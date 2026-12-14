# ⚡ InstanteYout 3.0

O **InstanteYout 3.0** é uma aplicação desktop para baixar conteúdo do YouTube, localizar músicas do Spotify no YouTube e recortar trechos de arquivos de áudio ou vídeo.

O projeto usa uma interface moderna feita em HTML/CSS/JavaScript, executada localmente com **Python** e **Eel**, com processamento de mídia realizado pelo `yt-dlp` e `ffmpeg`.

---

## 🖼️ Interface

> Imagem da interface da versão atual

![Interface do InstanteYout 3.0](InstanteYout.png)

---

## 🎯 Recursos

### Download de mídias

- 🎵 Download de música do YouTube em MP3
- 🎥 Download de vídeo do YouTube em MP4
- 🎧 Busca e download de músicas do Spotify no YouTube
- 📁 Seleção da pasta de destino
- 📊 Feedback visual de progresso e conclusão
- 🔊 Conversão e pós-processamento com `ffmpeg`

### Corte de áudio e vídeo

- ✂️ Modo dedicado para editar arquivos locais
- 📂 Compatível com MP3, M4A, AAC, WAV, FLAC, OGG, OPUS, MP4, MKV e MOV
- ⏱️ Linha do tempo interativa para marcar trechos
- ➕ Adição manual de intervalos em segundos
- 🔀 Remoção de vários trechos em uma única operação
- 🧹 Junção automática das partes restantes
- 🛡️ O arquivo original é preservado; uma cópia recortada é criada

### Tutorial guiado

- ❔ Tutorial disponível a qualquer momento pelo botão **Ver tutorial**
- 🟢 Orientação específica para os modos de download
- ✂️ Orientação específica para os controles de edição
- 🎯 Destaque visual dos elementos e explicações passo a passo

---

## 🧠 Como funciona o Spotify

O InstanteYout **não baixa o arquivo diretamente do Spotify**.

1. O usuário fornece o link da faixa do Spotify.
2. O aplicativo obtém o título e o artista da página.
3. Uma busca inteligente pelo conteúdo encontrado é feita no YouTube.
4. O primeiro resultado correspondente é baixado em áudio MP3.

O processo não depende de Node.js nem de uma API paga do Spotify.

---

## ✂️ Como recortar um arquivo

1. Selecione o modo **Editar**.
2. Clique em **Escolher arquivo** e selecione um áudio ou vídeo compatível.
3. Arraste sobre a linha do tempo para marcar os trechos que devem ser removidos.
4. Como alternativa, informe o início e o fim em segundos e clique em **Adicionar trecho**.
5. Confira a lista de intervalos e remova qualquer trecho que não desejar.
6. Clique em **Remover trechos e salvar cópia**.

A cópia será criada na mesma pasta do arquivo original, com o nome `_recortado` antes da extensão. Se já existir uma cópia com esse nome, o programa adicionará um número ao nome.

---

## 📦 Tecnologias utilizadas

- Python 3.12+
- Eel
- yt-dlp
- tkinter
- FFmpeg
- HTML, CSS e JavaScript
- PyInstaller

---

## 🖥️ Interface

- Barra superior com os modos Música, Vídeo, Spotify e Editar
- Área principal com indicação do modo ativo
- Campos para URL e pasta de destino
- Seletor de arquivo local para edição
- Linha do tempo com escala adaptada à duração
- Lista de intervalos marcados para remoção
- Mensagens de status, progresso, sucesso e erro
- Tutorial guiado com destaque dos elementos

---

## 🚀 Executando o projeto

### Pré-requisitos

- Python 3.12 ou superior
- `ffmpeg.exe` disponível na raiz do projeto
- Dependências Python: `eel` e `yt-dlp`

### Instalação

```bash
python -m venv .venv
.venv\Scripts\activate
pip install eel yt-dlp
```

### Início

```bash
python main.py
```

A aplicação abre uma janela desktop em uma porta local disponível, iniciando em `8000` quando estiver livre.

---

## 📦 Gerando o executável

O projeto já possui o arquivo `main.spec` preparado para o PyInstaller:

```bash
pip install pyinstaller
pyinstaller main.spec
```

Coloque `ffmpeg.exe` na raiz do projeto antes de gerar o executável. O arquivo gerado poderá ser encontrado na pasta `dist`.

---

## 🧑‍💻 Autor

Desenvolvido por **Gabriel Ramos Corrêa**

💻 Desenvolvedor Full Stack  
🚀 Apaixonado por transformar ideias em soluções digitais  
🧠 Explorador de sistemas, automações e aplicações desktop

---

© Gabriel Ramos Corrêa – Todos os direitos reservados.
