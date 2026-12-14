import os
import subprocess
import eel
import re
import math
import tkinter as tk
from tkinter import filedialog
import yt_dlp
import socket

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = os.path.join(BASE_DIR, 'web')
eel.init(WEB_DIR)


@eel.expose
def selecionar_pasta():
    root = tk.Tk()
    root.withdraw()
    root.attributes('-topmost', True)
    pasta = filedialog.askdirectory()
    root.destroy()
    return pasta


@eel.expose
def selecionar_arquivo_midia():
    root = tk.Tk()
    root.withdraw()
    root.attributes('-topmost', True)
    arquivo = filedialog.askopenfilename(
        filetypes=[
            ('Áudio e vídeo', '*.mp3 *.m4a *.aac *.wav *.flac *.ogg *.opus *.mp4 *.mkv *.mov'),
            ('Todos os arquivos', '*.*'),
        ]
    )
    root.destroy()
    return arquivo


def obter_informacoes_midia(arquivo):
    ffmpeg_path = os.path.join(BASE_DIR, 'ffmpeg.exe')
    resultado = subprocess.run(
        [ffmpeg_path, '-hide_banner', '-i', arquivo],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        creationflags=subprocess.CREATE_NO_WINDOW
    )
    informacoes = resultado.stderr.decode('utf-8', errors='replace')
    duracao_match = re.search(
        r'Duration:\s*(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)',
        informacoes
    )
    if not duracao_match:
        raise ValueError('Não foi possível identificar a duração do arquivo.')

    horas, minutos, segundos = duracao_match.groups()
    duracao = int(horas) * 3600 + int(minutos) * 60 + float(segundos)
    linhas_stream = re.findall(r'Stream #\d+:\d+.*', informacoes)
    tem_video = any(
        re.search(r'\bVideo:', linha) and 'attached pic' not in linha
        for linha in linhas_stream
    )
    tem_audio = any(re.search(r'\bAudio:', linha) for linha in linhas_stream)
    if not tem_audio and not tem_video:
        raise ValueError('O arquivo não contém uma faixa de áudio ou vídeo compatível.')

    return duracao, tem_video, tem_audio


@eel.expose
def inspecionar_midia(arquivo):
    try:
        if not os.path.isfile(arquivo):
            return {'erro': 'Selecione um arquivo de áudio ou vídeo existente.'}
        duracao, tem_video, tem_audio = obter_informacoes_midia(arquivo)
        if not math.isfinite(duracao) or duracao <= 0:
            return {'erro': 'O arquivo não possui uma duração válida para edição.'}
        return {
            'duracao': duracao,
            'tem_video': tem_video,
            'tem_audio': tem_audio,
        }
    except (OSError, RuntimeError, ValueError, subprocess.SubprocessError) as e:
        return {'erro': f'Não foi possível carregar o arquivo: {e}'}


def proximo_caminho_recortado(arquivo):
    pasta, nome = os.path.split(arquivo)
    nome_base, extensao = os.path.splitext(nome)
    candidato = os.path.join(pasta, f'{nome_base}_recortado{extensao}')
    numero = 1
    while os.path.exists(candidato):
        candidato = os.path.join(
            pasta, f'{nome_base}_recortado_{numero}{extensao}')
        numero += 1
    return candidato


@eel.expose
def recortar_trechos(arquivo, intervalos):
    try:
        if not os.path.isfile(arquivo):
            return '❌ Selecione um arquivo de áudio ou vídeo existente.'

        if not isinstance(intervalos, list) or not intervalos:
            return '❌ Selecione ao menos um trecho para remover.'

        duracao, tem_video, tem_audio = obter_informacoes_midia(arquivo)

        cortes = []
        for intervalo in intervalos:
            if not isinstance(intervalo, dict):
                return '❌ Um dos trechos selecionados está inválido.'
            if 'inicio' not in intervalo or 'fim' not in intervalo:
                return '❌ Um dos trechos selecionados está incompleto.'
            try:
                inicio = float(intervalo['inicio'])
                fim = float(intervalo['fim'])
            except (TypeError, ValueError):
                return '❌ Os tempos precisam ser números válidos.'
            if not math.isfinite(inicio) or not math.isfinite(fim):
                return '❌ Os tempos precisam ser números válidos.'
            if inicio < 0 or fim <= inicio or fim > duracao:
                return f'❌ Cada trecho deve estar entre 0 e {duracao:.2f} segundos e ter duração positiva.'
            cortes.append((inicio, fim))

        cortes.sort()
        cortes_unificados = []
        for inicio, fim in cortes:
            if cortes_unificados and inicio <= cortes_unificados[-1][1]:
                cortes_unificados[-1] = (
                    cortes_unificados[-1][0],
                    max(cortes_unificados[-1][1], fim)
                )
            else:
                cortes_unificados.append((inicio, fim))

        partes = []
        cursor = 0.0
        for inicio, fim in cortes_unificados:
            if inicio > cursor:
                partes.append((cursor, inicio))
            cursor = max(cursor, fim)
        if cursor < duracao:
            partes.append((cursor, duracao))
        if not partes:
            return '❌ Os trechos selecionados cobrem o arquivo inteiro.'

        extensao = os.path.splitext(arquivo)[1].lower()
        extensoes_audio = {
            '.mp3': ('libmp3lame', ['-q:a', '2']),
            '.m4a': ('aac', ['-b:a', '192k']),
            '.aac': ('aac', ['-b:a', '192k']),
            '.wav': ('pcm_s16le', []),
            '.flac': ('flac', []),
            '.ogg': ('libvorbis', ['-q:a', '5']),
            '.opus': ('libopus', ['-b:a', '160k']),
        }
        extensoes_video = {'.mp4', '.mkv', '.mov'}
        if tem_video and extensao not in extensoes_video:
            return '❌ Para vídeo, use um arquivo MP4, MKV ou MOV.'
        if not tem_video and extensao not in extensoes_audio:
            return '❌ Formato de áudio não compatível para salvar a cópia recortada.'

        def formatar_tempo(segundos):
            return format(segundos, '.6f').rstrip('0').rstrip('.')

        filtros = []
        if tem_video:
            for indice, (inicio, fim) in enumerate(partes):
                inicio_texto = formatar_tempo(inicio)
                fim_texto = formatar_tempo(fim)
                video_label = f'v{indice}'
                filtros.append(
                    f'[0:v:0]trim=start={inicio_texto}:end={fim_texto},'
                    f'setpts=PTS-STARTPTS[{video_label}]'
                )
                if tem_audio:
                    audio_label = f'a{indice}'
                    filtros.append(
                        f'[0:a:0]atrim=start={inicio_texto}:end={fim_texto},'
                        f'asetpts=PTS-STARTPTS[{audio_label}]'
                    )

            if len(partes) == 1:
                filtros.append('[v0]null[vout]')
                if tem_audio:
                    filtros.append('[a0]anull[aout]')
            elif tem_audio:
                entradas = ''.join(
                    f'[v{indice}][a{indice}]' for indice in range(len(partes))
                )
                filtros.append(
                    f'{entradas}concat=n={len(partes)}:v=1:a=1[vout][aout]'
                )
            else:
                entradas = ''.join(
                    f'[v{indice}]' for indice in range(len(partes))
                )
                filtros.append(
                    f'{entradas}concat=n={len(partes)}:v=1:a=0[vout]'
                )
        else:
            for indice, (inicio, fim) in enumerate(partes):
                inicio_texto = formatar_tempo(inicio)
                fim_texto = formatar_tempo(fim)
                filtros.append(
                    f'[0:a:0]atrim=start={inicio_texto}:end={fim_texto},'
                    f'asetpts=PTS-STARTPTS[a{indice}]'
                )

            if len(partes) == 1:
                filtros.append('[a0]anull[aout]')
            else:
                entradas = ''.join(
                    f'[a{indice}]' for indice in range(len(partes))
                )
                filtros.append(
                    f'{entradas}concat=n={len(partes)}:v=0:a=1[aout]'
                )

        saida = proximo_caminho_recortado(arquivo)
        comando = [
            os.path.join(BASE_DIR, 'ffmpeg.exe'),
            '-hide_banner',
            '-y',
            '-i', arquivo,
            '-filter_complex', ';'.join(filtros),
        ]
        if tem_video:
            comando.extend(['-map', '[vout]', '-c:v', 'libx264', '-preset', 'medium'])
            if tem_audio:
                comando.extend(['-map', '[aout]', '-c:a', 'aac', '-b:a', '192k'])
        else:
            codec, opcoes_codec = extensoes_audio[extensao]
            comando.extend(['-map', '[aout]', '-c:a', codec, *opcoes_codec])
        comando.extend(['-map_metadata', '0', '-map_chapters', '-1', saida])

        try:
            resultado = subprocess.run(
                comando,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
                creationflags=subprocess.CREATE_NO_WINDOW
            )
            if resultado.returncode != 0:
                erro = resultado.stderr.decode('utf-8', errors='replace').strip()
                raise RuntimeError(
                    f'FFmpeg retornou código {resultado.returncode}: {erro or "erro sem detalhes"}'
                )
            if not os.path.isfile(saida) or os.path.getsize(saida) == 0:
                raise RuntimeError('O FFmpeg não gerou um arquivo recortado válido.')
        except (OSError, RuntimeError):
            if os.path.exists(saida):
                os.remove(saida)
            raise

        return f'✅ {len(cortes_unificados)} trecho(s) removido(s). Cópia salva em:\n{saida}'
    except (OSError, RuntimeError, ValueError, subprocess.SubprocessError) as e:
        return f'❌ Não foi possível recortar o arquivo: {e}'


@eel.expose
def download_youtube_audio(url, pasta_destino):
    try:
        if not os.path.exists(pasta_destino):
            return "Erro: Pasta de destino não encontrada. Verifique o caminho."

        ydl_opts_audio = {
            'format': 'bestaudio/best',
            'outtmpl': os.path.join(pasta_destino, '%(title)s.%(ext)s'),
            'noplaylist': True,
            'ffmpeg_location': os.path.join(BASE_DIR, 'ffmpeg.exe'),
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            }],
        }

        with yt_dlp.YoutubeDL(ydl_opts_audio) as ydl:
            info = ydl.extract_info(url)
            filename = ydl.prepare_filename(info)
            mp3_file = os.path.splitext(filename)[0] + '.mp3'

        return f"✅ Áudio baixado com sucesso em:\n{mp3_file}"

    except Exception as e:
        return f"❌ Ocorreu um erro: {str(e)}"


@eel.expose
def download_youtube_video(url, pasta_destino):
    try:
        if not os.path.isdir(pasta_destino):
            return "❌ Pasta de destino não encontrada."

        def hook(d):
            if d['status'] == 'downloading':
                percentual_str = d.get('_percent_str', '').strip()

                match = re.search(r'(\d{1,3}\.\d{1,2})%', percentual_str)

                if match:
                    percentual = match.group(1)
                else:
                    percentual = '0.00'

                eel.atualizar_progresso(f"🔽 Baixando vídeo: {percentual}%")
            elif d['status'] == 'finished':
                eel.atualizar_progresso(
                    '✅ Download de vídeo concluído! Agora baixando áudio...')

        ydl_opts_video = {
            'outtmpl': os.path.join(pasta_destino, '%(title)s_video.%(ext)s'),
            'format': 'bestvideo',
            'noplaylist': True,
            'progress_hooks': [hook],
        }
        with yt_dlp.YoutubeDL(ydl_opts_video) as ydl:
            info_dict = ydl.extract_info(url, download=True)
            video_file = ydl.prepare_filename(info_dict)

        ydl_opts_audio = {
            'outtmpl': os.path.join(pasta_destino, '%(title)s_audio.%(ext)s'),
            'format': 'bestaudio',
            'noplaylist': True,
            'progress_hooks': [hook],
        }
        with yt_dlp.YoutubeDL(ydl_opts_audio) as ydl:
            info_dict = ydl.extract_info(url, download=True)
            audio_file = ydl.prepare_filename(info_dict)

        output_stem = os.path.splitext(os.path.basename(video_file))[0]
        if output_stem.endswith('_video'):
            output_stem = output_stem[:-len('_video')]
        output_file = os.path.join(pasta_destino, f'{output_stem}.mp4')

        eel.atualizar_progresso('🛠️ Mesclando vídeo e áudio...')
        merge_video_audio(video_file, audio_file, output_file)

        if not os.path.isfile(output_file) or os.path.getsize(output_file) == 0:
            raise RuntimeError("O FFmpeg não gerou um arquivo de vídeo válido.")

        os.remove(video_file)
        os.remove(audio_file)

        eel.atualizar_progresso('✅ Vídeo finalizado com sucesso!')
        return f'Vídeo Baixado com Sucesso: {output_file}'

    except Exception as e:
        mensagem_erro = f'❌ Erro ao baixar ou mesclar o vídeo: {e}'
        eel.atualizar_progresso(mensagem_erro)
        return mensagem_erro


def merge_video_audio(video_file, audio_file, output_file):
    ffmpeg_path = os.path.join(BASE_DIR, 'ffmpeg.exe')

    comando = [
        ffmpeg_path,
        '-y',
        '-i', video_file,
        '-i', audio_file,
        '-c:v', 'copy',
        '-c:a', 'aac',
        '-strict', 'experimental',
        output_file
    ]

    resultado = subprocess.run(
        comando,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        creationflags=subprocess.CREATE_NO_WINDOW
    )
    if resultado.returncode != 0:
        erro = resultado.stderr.decode('utf-8', errors='replace').strip()
        raise RuntimeError(
            f"FFmpeg retornou código {resultado.returncode}: {erro or 'erro sem detalhes'}"
        )


@eel.expose
def download_spotify_audio(url, pasta_destino):
    try:
        import urllib.request
        import re
        import yt_dlp
        import os

        if not os.path.exists(pasta_destino):
            return "❌ Pasta de destino não encontrada."

        # ---------- 1. Buscar HTML da página do Spotify ----------
        headers = {
            "User-Agent": "Mozilla/5.0"
        }

        req = urllib.request.Request(url, headers=headers)
        html = urllib.request.urlopen(
            req).read().decode("utf-8", errors="ignore")

        # ---------- 2. Extrair og:title ----------
        match = re.search(
            r'<meta property="og:title" content="([^"]+)"',
            html
        )

        if not match:
            return "❌ Não foi possível extrair informações da música."

        titulo_spotify = match.group(1).strip()
        # Exemplo: "GOZALO - Ariis"

        # ---------- 3. Configurar yt-dlp ----------
        ydl_opts = {
            'format': 'bestaudio/best',
            'outtmpl': os.path.join(pasta_destino, '%(title)s.%(ext)s'),
            'noplaylist': True,
            'ffmpeg_location': os.path.join(BASE_DIR, 'ffmpeg.exe'),
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            }],
            'quiet': True,
            'no_warnings': True
        }

        # ---------- 4. Buscar no YouTube ----------
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.extract_info(
                f"ytsearch1:{titulo_spotify}",
                download=True
            )

        return f"✅ Música '{titulo_spotify}' baixada com sucesso!"

    except Exception as e:
        return f"❌ Erro ao baixar música do Spotify:\n{str(e)}"


@eel.expose
def sair_do_app():
    eel.sleep(1)
    os._exit(0)


def porta_disponivel(porta_inicial=8000):
    porta = porta_inicial
    while True:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            if sock.connect_ex(('localhost', porta)) != 0:
                return porta
            porta += 1


if __name__ == "__main__":
    porta = porta_disponivel(8000)

    try:
        eel.start('index.html', size=(960, 720), block=True, port=porta)
    except Exception as e:
        print(f"Erro ao iniciar o Eel na porta {porta}: {e}")
        os._exit(1)
