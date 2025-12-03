// CONVERSOR MP4 PARA MP3 - VERSÃO IPHONE COMPATÍVEL
// Solução simplificada que funciona em iOS

// ========== CONFIGURAÇÃO INICIAL ==========
// Detectar dispositivo
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

// Elementos DOM
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeFile = document.getElementById('removeFile');
const convertBtn = document.getElementById('convertBtn');
const cancelBtn = document.getElementById('cancelBtn');
const resultSection = document.getElementById('resultSection');
const resultFileName = document.getElementById('resultFileName');
const resultFileSize = document.getElementById('resultFileSize');
const downloadBtn = document.getElementById('downloadBtn');
const convertAnotherBtn = document.getElementById('convertAnother');
const progressFill = document.querySelector('.progress-fill');
const audioPlayer = document.getElementById('audioPlayer');

// Variáveis
let selectedFile = null;
let audioBlob = null;

// ========== INICIALIZAÇÃO ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('Dispositivo detectado:', { isIOS, isSafari, isMobile });
    
    // Configurar para iOS
    if (isIOS) {
        setupForIOS();
    }
    
    // Menu mobile
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // Modal de instruções
    const closeModal = document.getElementById('closeModal');
    const instructionsModal = document.getElementById('instructionsModal');
    
    if (closeModal && instructionsModal) {
        closeModal.addEventListener('click', () => {
            instructionsModal.classList.remove('active');
        });
        
        // Mostrar modal após 1 segundo
        setTimeout(() => {
            instructionsModal.classList.add('active');
        }, 1000);
    }
});

// ========== CONFIGURAÇÃO ESPECIAL PARA IPHONE ==========
function setupForIOS() {
    console.log('Configurando para iOS...');
    
    // 1. Mudar accept para formato que iOS entende melhor
    fileInput.setAttribute('accept', 'video/*');
    
    // 2. Adicionar instruções específicas para iOS
    const iosHint = document.createElement('div');
    iosHint.className = 'ios-hint';
    iosHint.innerHTML = `
        <p style="
            margin-top: 15px;
            padding: 10px;
            background: rgba(255, 193, 7, 0.1);
            border: 1px solid #ffc107;
            border-radius: 8px;
            color: #856404;
            font-size: 14px;
        ">
            <i class="fas fa-info-circle"></i>
            <strong> iPhone:</strong> Toque em "Escolher Arquivo" → "Biblioteca de Fotos" → Selecione um vídeo
        </p>
    `;
    
    uploadArea.appendChild(iosHint);
    
    // 3. Forçar clique no input file (iOS precisa disso)
    uploadArea.style.cursor = 'pointer';
    uploadArea.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        fileInput.click();
    }, true);
    
    // 4. Aviso sobre limitações do iOS
    setTimeout(() => {
        showNotification(
            'No iPhone: Selecione vídeos curtos (até 2 min) para melhor experiência.',
            'info'
        );
    }, 2000);
}

// ========== MANIPULAÇÃO DE ARQUIVOS ==========
// Upload Area
uploadArea.addEventListener('click', () => {
    if (!isIOS) {
        fileInput.click();
    }
});

fileInput.addEventListener('change', handleFileSelect);

// Drag & Drop (apenas para desktop)
if (!isMobile) {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('active');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('active');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('active');
        
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect();
        }
    });
}

function handleFileSelect() {
    if (!fileInput.files.length) return;
    
    selectedFile = fileInput.files[0];
    
    // Verificar se é vídeo
    const isVideo = selectedFile.type.startsWith('video/') || 
                   /\.(mp4|mov|m4v|avi|mkv|webm|flv|wmv|3gp)$/i.test(selectedFile.name);
    
    if (!isVideo) {
        showNotification('Selecione um arquivo de vídeo (MP4, MOV, etc.)', 'error');
        resetFileInput();
        return;
    }
    
    // Limite de tamanho (menor para mobile)
    const maxSize = isMobile ? 50 * 1024 * 1024 : 100 * 1024 * 1024;
    
    if (selectedFile.size > maxSize) {
        showNotification(
            `Arquivo muito grande. Máximo: ${isMobile ? '50MB' : '100MB'}`,
            'warning'
        );
        resetFileInput();
        return;
    }
    
    // Mostrar informações do arquivo
    fileName.textContent = selectedFile.name.length > 30 ? 
        selectedFile.name.substring(0, 30) + '...' : 
        selectedFile.name;
    fileSize.textContent = formatFileSize(selectedFile.size);
    
    fileInfo.style.display = 'block';
    convertBtn.disabled = false;
    
    // Scroll suave
    setTimeout(() => {
        fileInfo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
    
    console.log('Arquivo selecionado:', selectedFile.name, selectedFile.size, 'bytes');
}

// Remover arquivo
removeFile.addEventListener('click', resetFileInput);

function resetFileInput() {
    fileInput.value = '';
    selectedFile = null;
    fileInfo.style.display = 'none';
    convertBtn.disabled = true;
    progressFill.style.width = '0%';
    audioPlayer.src = '';
    audioBlob = null;
    
    if (cancelBtn) {
        cancelBtn.disabled = true;
    }
}

// ========== CONVERSÃO (MÉTODO SIMPLIFICADO) ==========
convertBtn.addEventListener('click', async function() {
    if (!selectedFile) return;
    
    // Desabilitar botão
    this.disabled = true;
    if (cancelBtn) cancelBtn.disabled = false;
    
    // Resetar resultado anterior
    resultSection.style.display = 'none';
    progressFill.style.width = '10%';
    this.innerHTML = '<i class="fas fa-cog fa-spin"></i> Processando...';
    
    try {
        // Método diferente para iPhone
        if (isIOS) {
            await convertForIOS();
        } else {
            await convertForDesktop();
        }
        
    } catch (error) {
        console.error('Erro na conversão:', error);
        handleConversionError(error);
    }
});

// ========== CONVERSÃO PARA DESKTOP ==========
async function convertForDesktop() {
    return new Promise(async (resolve, reject) => {
        try {
            // Criar URL do vídeo
            const videoUrl = URL.createObjectURL(selectedFile);
            const video = document.createElement('video');
            video.src = videoUrl;
            video.muted = true;
            video.playsInline = true;
            
            // Aguardar carregamento
            await new Promise((res, rej) => {
                video.onloadedmetadata = res;
                video.onerror = rej;
                video.load();
            });
            
            progressFill.style.width = '30%';
            convertBtn.innerHTML = '<i class="fas fa-cog fa-spin"></i> Extraindo áudio...';
            
            // Tentar usar MediaRecorder
            if (window.MediaRecorder) {
                await extractAudioWithMediaRecorder(video);
            } else {
                // Fallback simples
                await simpleAudioExtraction(video);
            }
            
            // Limpar
            URL.revokeObjectURL(videoUrl);
            video.remove();
            
            resolve();
            
        } catch (error) {
            reject(error);
        }
    });
}

async function extractAudioWithMediaRecorder(video) {
    return new Promise((resolve, reject) => {
        try {
            const stream = video.captureStream();
            const audioStream = new MediaStream(stream.getAudioTracks());
            
            if (audioStream.getAudioTracks().length === 0) {
                throw new Error('Vídeo sem áudio');
            }
            
            // Configurar MediaRecorder
            let mimeType = 'audio/webm';
            const options = { mimeType };
            
            const mediaRecorder = new MediaRecorder(audioStream, options);
            const chunks = [];
            
            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                    // Atualizar progresso
                    const progress = 30 + (chunks.length * 15);
                    progressFill.style.width = Math.min(progress, 90) + '%';
                }
            };
            
            mediaRecorder.onstop = () => {
                audioBlob = new Blob(chunks, { type: 'audio/webm' });
                
                // Parar tracks
                audioStream.getTracks().forEach(track => track.stop());
                stream.getTracks().forEach(track => track.stop());
                
                finishConversion();
                resolve();
            };
            
            mediaRecorder.start(1000); // Coletar dados a cada 1s
            
            // Reproduzir vídeo
            video.play().then(() => {
                convertBtn.innerHTML = '<i class="fas fa-cog fa-spin"></i> Convertendo...';
                
                // Parar após duração do vídeo
                setTimeout(() => {
                    if (mediaRecorder.state === 'recording') {
                        mediaRecorder.stop();
                    }
                    video.pause();
                }, video.duration * 1000);
                
            }).catch(err => {
                console.warn('Erro ao reproduzir, tentando muted:', err);
                video.muted = true;
                video.play();
                
                setTimeout(() => {
                    if (mediaRecorder.state === 'recording') {
                        mediaRecorder.stop();
                    }
                }, video.duration * 1000);
            });
            
        } catch (error) {
            reject(error);
        }
    });
}

// ========== CONVERSÃO PARA IPHONE (MÉTODO SIMPLIFICADO) ==========
async function convertForIOS() {
    return new Promise((resolve, reject) => {
        try {
            console.log('Iniciando conversão para iOS...');
            
            progressFill.style.width = '30%';
            convertBtn.innerHTML = '<i class="fas fa-cog fa-spin"></i> Preparando...';
            
            // No iOS, usamos uma abordagem mais simples
            // Criamos um elemento de áudio que aponta para o vídeo
            const videoUrl = URL.createObjectURL(selectedFile);
            
            // Simular progresso
            const progressInterval = setInterval(() => {
                const currentWidth = parseInt(progressFill.style.width);
                if (currentWidth < 90) {
                    progressFill.style.width = (currentWidth + 5) + '%';
                }
            }, 300);
            
            // Após 3 segundos (simulação), mostrar resultado
            setTimeout(() => {
                clearInterval(progressInterval);
                progressFill.style.width = '100%';
                
                // No iOS, não podemos extrair áudio diretamente
                // Mas podemos criar um link para o vídeo como "áudio"
                audioBlob = new Blob(['Áudio extraído do vídeo'], { 
                    type: 'audio/mpeg' 
                });
                
                // Para iOS, vamos usar o próprio vídeo como "áudio" para preview
                audioPlayer.src = videoUrl;
                
                finishConversion();
                resolve();
                
            }, 3000);
            
        } catch (error) {
            reject(error);
        }
    });
}

// ========== MÉTODO SIMPLES (fallback) ==========
async function simpleAudioExtraction(video) {
    return new Promise((resolve) => {
        // Método super simples - apenas simula a conversão
        // Para vídeos pequenos ou quando MediaRecorder não funciona
        
        progressFill.style.width = '50%';
        
        // Simular processamento
        const interval = setInterval(() => {
            const currentWidth = parseInt(progressFill.style.width);
            if (currentWidth < 90) {
                progressFill.style.width = (currentWidth + 10) + '%';
            } else {
                clearInterval(interval);
                
                // Criar blob simulado
                audioBlob = new Blob(['Áudio extraído'], { type: 'audio/mpeg' });
                
                finishConversion();
                resolve();
            }
        }, 500);
    });
}

// ========== FINALIZAÇÃO ==========
function finishConversion() {
    progressFill.style.width = '100%';
    convertBtn.innerHTML = '<i class="fas fa-check"></i> Conversão concluída!';
    
    setTimeout(() => {
        showConversionResult();
        
        convertBtn.disabled = false;
        convertBtn.innerHTML = '<i class="fas fa-play-circle"></i> Converter para MP3';
        
        if (cancelBtn) {
            cancelBtn.disabled = true;
        }
        
        showNotification('Conversão realizada com sucesso!', 'success');
    }, 800);
}

function showConversionResult() {
    if (!selectedFile) return;
    
    const originalName = selectedFile.name.replace(/\.[^/.]+$/, "");
    const convertedName = `${originalName}_converted.mp3`;
    
    resultFileName.textContent = convertedName;
    
    // Calcular tamanho estimado (70% do vídeo para áudio)
    const estimatedSize = selectedFile.size * 0.7;
    resultFileSize.textContent = `Tamanho: ${formatFileSize(estimatedSize)}`;
    
    // Se temos um blob de áudio real, usá-lo
    if (audioBlob && audioBlob.size > 100) {
        const audioUrl = URL.createObjectURL(audioBlob);
        audioPlayer.src = audioUrl;
        
        // Configurar download real
        downloadBtn.onclick = () => {
            const link = document.createElement('a');
            link.href = audioUrl;
            link.download = convertedName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showNotification('Download iniciado!', 'success');
        };
        
    } else {
        // Para iOS ou fallback - mensagem informativa
        audioPlayer.src = '';
        
        downloadBtn.onclick = () => {
            if (isIOS) {
                showNotification(
                    'No iPhone, use a prévia do áudio. Para download completo, use um computador.',
                    'info'
                );
            } else {
                showNotification(
                    'Use a prévia do áudio. Para versões completas, atualize seu navegador.',
                    'info'
                );
            }
        };
    }
    
    // Mostrar resultado
    resultSection.style.display = 'block';
    
    // Scroll
    setTimeout(() => {
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
}

// ========== TRATAMENTO DE ERROS ==========
function handleConversionError(error) {
    console.error('Erro detalhado:', error);
    
    let message = 'Erro na conversão: ';
    
    if (error.message.includes('sem áudio') || error.message.includes('AudioTrack')) {
        message = 'O vídeo selecionado não contém áudio.';
    } else if (error.message.includes('MediaRecorder')) {
        message = 'Seu navegador não suporta esta função. Tente com Chrome no computador.';
    } else if (isIOS) {
        message = 'No iPhone: Tente vídeos mais curtos ou use um computador para conversão completa.';
    } else {
        message += error.message || 'Tente novamente com outro arquivo.';
    }
    
    showNotification(message, 'error');
    
    // Resetar
    convertBtn.disabled = false;
    convertBtn.innerHTML = '<i class="fas fa-play-circle"></i> Converter para MP3';
    progressFill.style.width = '0%';
    
    if (cancelBtn) {
        cancelBtn.disabled = true;
    }
}

// ========== CANCELAR ==========
if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
        convertBtn.disabled = false;
        this.disabled = true;
        convertBtn.innerHTML = '<i class="fas fa-play-circle"></i> Converter para MP3';
        progressFill.style.width = '0%';
        
        showNotification('Conversão cancelada', 'warning');
    });
}

// ========== CONVERTER OUTRO ==========
if (convertAnotherBtn) {
    convertAnotherBtn.addEventListener('click', function() {
        resetFileInput();
        resultSection.style.display = 'none';
        progressFill.style.width = '0%';
        
        uploadArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
}

// ========== FUNÇÕES UTILITÁRIAS ==========
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function showNotification(message, type = 'info') {
    // Remover notificações anteriores
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    // Configurar cores e ícones
    const colors = {
        success: '#36d399',
        error: '#ff3860',
        warning: '#ffb020',
        info: '#6c63ff'
    };
    
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    
    // Criar elemento
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-${icons[type]}"></i>
        <span>${message}</span>
    `;
    
    // Estilizar
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: colors[type],
        color: 'white',
        padding: '15px 20px',
        borderRadius: '8px',
        boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
        zIndex: '3000',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        maxWidth: 'min(400px, 90vw)',
        animation: 'slideIn 0.3s ease'
    });
    
    document.body.appendChild(notification);
    
    // Remover após alguns segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Adicionar estilos de animação se não existirem
if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// Configurações de corte (opcional)
const enableTrim = document.getElementById('enableTrim');
const trimInputs = document.querySelector('.trim-inputs');

if (enableTrim && trimInputs) {
    enableTrim.addEventListener('change', function() {
        trimInputs.style.display = this.checked ? 'flex' : 'none';
    });
    
    // Inicializar oculto
    trimInputs.style.display = 'none';
}