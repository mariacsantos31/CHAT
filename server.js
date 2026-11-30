const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve os arquivos estáticos da pasta "public"
app.use(express.static(path.join(__dirname, 'public')));

const historicoMensagens = [];

io.on('connection', (socket) => {
    console.log('Usuário conectado:', socket.id);

    socket.on('entrar', (nome) => {
        socket.nome = nome;
        socket.emit('historico', historicoMensagens);
        socket.broadcast.emit('usuario entrou', nome);
    });

    socket.on('chat message', (texto) => {
        if (!socket.nome || !texto || !texto.trim()) {
            return;
        }

        const dadosMensagem = {
            nome: socket.nome,
            mensagem: texto.trim(),
            horario: new Date().toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        historicoMensagens.push(dadosMensagem);
        if (historicoMensagens.length > 100) {
            historicoMensagens.shift();
        }

        io.emit('chat message', dadosMensagem);
    });

    socket.on('disconnect', () => {
        if (socket.nome) {
            io.emit('usuario saiu', socket.nome);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});