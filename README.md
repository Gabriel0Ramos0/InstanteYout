# ⚡ InstanteYout 2

**InstanteYout 2** é a evolução do InstanteYout: uma aplicação desktop com interface moderna e intuitiva para download rápido de **vídeos e músicas do YouTube** e **músicas do Spotify**, tudo em um só lugar.

O projeto foi reestruturado para maior estabilidade, desempenho e independência de dependências externas, utilizando **Python**, **Eel** e **yt-dlp**, com foco em funcionamento local e empacotamento em `.exe`.

---

## 🖼️ Interface – InstanteYout 2

> 📌 *Imagem da interface da versão 2*

![Interface InstanteYout 2](InstanteYout2.png)

---

## 🎯 Funcionalidades

- 🎵 Download de **músicas (MP3)** do YouTube  
- 🎥 Download de **vídeos (MP4)** do YouTube  
- 🎧 Download de **músicas do Spotify** (via busca inteligente no YouTube)
- 🔍 Extração automática de metadados (título e artista)
- 📥 Qualidade máxima disponível
- 📁 Seleção personalizada de diretório de salvamento
- ⚙️ Conversão e pós-processamento automático com `ffmpeg`
- 🧠 Sistema inteligente de busca para evitar downloads incorretos
- 🖥️ Interface gráfica moderna e simples de usar

---

## 🧠 Como funciona o Spotify no InstanteYout 2

O InstanteYout 2 **não baixa diretamente do Spotify**.  
Ele funciona da seguinte forma:

1. 🔗 O usuário fornece o link da música do Spotify  
2. 🧩 O sistema extrai os metadados da faixa (nome e artista)  
3. 🔍 Realiza uma busca precisa no YouTube  
4. 🎶 Baixa a versão correspondente em áudio (.mp3)  

Tudo isso **sem depender de Node.js ou APIs externas**.

---

## 📦 Tecnologias e Bibliotecas Utilizadas

- `Python 3.12+`
- `yt-dlp`
- `eel`
- `tkinter`
- `subprocess`
- `socket`
- `ffmpeg` (binário externo incluso)

---

## 🖥️ Interface do Aplicativo

- Campo para colar link (YouTube ou Spotify)
- Campo para selecionar pasta de destino
- Seleção de modo:
  - 🎵 Música YouTube
  - 🎥 Vídeo YouTube
  - 🎧 Música Spotify
- Indicador visual do modo ativo
- Feedback de progresso e status
- Sistema de avisos e mensagens amigáveis

---

## 🚀 Diferenciais da Versão 2

- 🔥 Remoção total da dependência de Node.js
- 🛡️ Maior compatibilidade com antivírus
- 📦 Preparado para empacotamento em `.exe`
- 🧠 Busca mais inteligente e precisa
- 🧩 Código mais organizado e robusto

---

## 🧑‍💻 Autor

Desenvolvido por **Gabriel Ramos Corrêa**

💻 Desenvolvedor Full Stack  
🚀 Apaixonado por transformar ideias em soluções digitais  
🧠 Explorador de sistemas, automações e aplicações desktop 

---

© Gabriel Ramos Corrêa – Todos os direitos reservados.
