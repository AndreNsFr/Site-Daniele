import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Diretório de uploads
const uploadDir = path.resolve(__dirname, '../../public/uploads/servicos');

// Garante que o diretório existe
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuração do multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Gera nome único: timestamp + random + extensão original
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
    cb(null, uniqueName);
  }
});

// Filtro: apenas imagens
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo não permitido. Use JPEG, PNG, WebP ou GIF.'), false);
  }
};

// Limite: 5MB
const limits = {
  fileSize: 5 * 1024 * 1024,
  files: 1
};

export const uploadServiceImage = multer({
  storage,
  fileFilter,
  limits
});

// Middleware de erro para upload
export function handleUploadError(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        erro: 'ARQUIVO_GRANDE', 
        mensagem: 'A imagem deve ter no máximo 5MB.' 
      });
    }
    return res.status(400).json({ 
      erro: 'UPLOAD_ERROR', 
      mensagem: err.message 
    });
  }
  if (err) {
    return res.status(400).json({ 
      erro: 'ARQUIVO_INVALIDO', 
      mensagem: err.message 
    });
  }
  next();
}

// Função auxiliar para deletar arquivo
export function deleteServiceImage(filename) {
  if (!filename) return Promise.resolve();
  const filePath = path.join(uploadDir, filename);
  return new Promise((resolve) => {
    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('[upload] Erro ao deletar imagem:', err);
      }
      resolve();
    });
  });
}

// Retorna URL pública para a imagem
export function getServiceImageUrl(filename) {
  if (!filename) return null;
  return `/uploads/servicos/${filename}`;
}