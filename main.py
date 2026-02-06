import os
import subprocess
import eel
import re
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
            video_title = info_dict['title']

        ydl_opts_audio = {
            'outtmpl': os.path.join(pasta_destino, '%(title)s_audio.%(ext)s'),
            'format': 'bestaudio',
            'noplaylist': True,
            'progress_hooks': [hook],
        }
        with yt_dlp.YoutubeDL(ydl_opts_audio) as ydl:
            info_dict = ydl.extract_info(url, download=True)
            audio_file = ydl.prepare_filename(info_dict)

        output_file = os.path.join(pasta_destino, f'{video_title}.mp4')

        eel.atualizar_progresso('🛠️ Mesclando vídeo e áudio...')
        merge_video_audio(video_file, audio_file, output_file)

        os.remove(video_file)
        os.remove(audio_file)

        eel.atualizar_progresso('✅ Vídeo finalizado com sucesso!')
        return f'Vídeo Baixado com Sucesso: {output_file}'

    except Exception as e:
        eel.atualizar_progresso('❌ Erro durante o processo.')
        return f'❌ O link fornecido não é válido ou ocorreu um erro.'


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

    subprocess.run(
        comando,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=subprocess.CREATE_NO_WINDOW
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

        headers = {
            "User-Agent": "Mozilla/5.0"
        }

        req = urllib.request.Request(url, headers=headers)
        html = urllib.request.urlopen(
            req).read().decode("utf-8", errors="ignore")

        match = re.search(
            r'<meta property="og:title" content="([^"]+)"',
            html
        )

        if not match:
            return "❌ Não foi possível extrair informações da música."

        titulo_spotify = match.group(1).strip()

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
        eel.start('index.html', size=(800, 650), block=True, port=porta)
    except Exception as e:
        print(f"Erro ao iniciar o Eel na porta {porta}: {e}")
        os._exit(1)
