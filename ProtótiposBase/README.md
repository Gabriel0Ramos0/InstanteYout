# 🎥 YouTube Video Downloader (Protótipo)

Este script em Python foi desenvolvido como **prova de conceito** para testar e validar o processo de download e mesclagem de vídeos do YouTube com qualidade máxima.  
Serviu como **base técnica para o desenvolvimento do aplicativo final**.

## ⚠️ Aviso Legal

> Este programa é fornecido **exclusivamente para fins educacionais e pessoais**.  
> O download de vídeos do YouTube pode violar os Termos de Serviço da plataforma.  
> **Utilize-o somente com conteúdo autorizado ou de domínio público.**  
> Respeite os direitos autorais e a legislação local vigente.

---

## ⚙️ Funcionalidades

- 📥 Baixa o melhor vídeo e o melhor áudio disponíveis separadamente.
- 🎞️ Mescla vídeo e áudio automaticamente em um único arquivo `.mp4`.
- 📌 Suporte para vídeos individuais (não suporta playlists).

---

## 🧰 Instalação

1. Clone o repositório:
   ```bash
   git clone https://github.com/Gabriel0Ramos0/Utilitarios-Youtube.git
   cd Utilitarios-Youtube
    ```

2. Instale as dependências necessárias:
    ```bash
    pip install yt-dlp
    ```

3. Certifique-se de ter o **FFmpeg** instalado, pois ele é usado para mesclar o vídeo e o áudio:
    - No Windows, baixe o [FFmpeg aqui](https://ffmpeg.org/download.html) e adicione-o ao seu PATH.
    - No Linux/Mac, você pode instalar o FFmpeg via gerenciador de pacotes:
        ```bash
        sudo apt-get install ffmpeg  # Para Debian/Ubuntu
        brew install ffmpeg          # Para macOS usando Homebrew
        ```

## 🚀 Como Usar

1. Defina a URL do vídeo que deseja baixar e a pasta onde deseja salvar o arquivo:
    ```python
    video_url = 'https://www.youtube.com/watch?v=EXEMPLO'
    downloads_path = os.path.join(os.path.expanduser("~"), "Downloads")
    save_path = os.path.join(downloads_path, 'Vídeos Youtube')
    ```

2. Execute o script:
    ```bash
    python youtube_downloader.py
    ```

3. O vídeo será baixado, mesclado com o áudio e salvo na pasta especificada.

## 📁 Sobre Esta Pasta

Este projeto foi criado como **um experimento técnico**, com foco em:

- Explorar bibliotecas como `yt-dlp` e `FFmpeg`
- Validar processos de manipulação de mídia
- Servir de base para a construção de um app com interface e funcionalidades mais completas

> Embora funcional, este script representa **um protótipo** e não o produto final.
