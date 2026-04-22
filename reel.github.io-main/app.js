const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Configuración de seguridad con Helmet
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:", "http:"],
            connectSrc: ["'self'", "https:"],
            frameSrc: ["'self'", "https://www.youtube.com"],
            mediaSrc: ["'self'", "https:", "data:"],
        },
    },
    crossOriginEmbedderPolicy: false
}));

// Rate limiting básico
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // límite de 100 requests por windowMs
    message: 'Demasiadas solicitudes desde esta IP, por favor intenta más tarde.',
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(limiter);

// Rate limiting específico para uploads
const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 10, // máximo 10 uploads por hora
    message: 'Límite de subida excedido. Intenta más tarde.',
});

app.set('view engine', 'ejs');
app.use(express.static('public', {
    maxAge: '1d', // Cache de 1 día para archivos estáticos
    etag: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Función para sanitizar strings
function sanitizeString(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/[<>]/g, '').trim();
}

// Función para validar URLs de YouTube
function isValidYouTubeUrl(url) {
    const youtubeRegex = /^https:\/\/www\.youtube\.com\/embed\/[a-zA-Z0-9_-]{11}(\?.*)?$/;
    return youtubeRegex.test(url);
}

// Videos de ejemplo (constante para evitar duplicación)
const DEFAULT_VIDEOS = [
    {
        src: 'https://www.youtube.com/embed/w8hP9h3n7aE?autoplay=1&mute=1&loop=1&playlist=w8hP9h3n7aE',
        title: 'Aurora Boreal - Paisaje Nórdico',
        author: '@naturevibes',
        description: 'Espectacular aurora boreal danzando en el cielo ártico #aurora #paisajes #naturaleza',
        type: 'youtube'
    },
    {
        src: 'https://www.youtube.com/embed/8N-qO3s0OJU?autoplay=1&mute=1&loop=1&playlist=8N-qO3s0OJU',
        title: 'Atardecer en las Montañas',
        author: '@mountainscapes',
        description: 'Un atardecer mágico pintando el cielo de colores imposibles #atardecer #montañas #paisaje',
        type: 'youtube'
    },
    {
        src: 'https://www.youtube.com/embed/0jVUHt0e8lI?autoplay=1&mute=1&loop=1&playlist=0jVUHt0e8lI',
        title: 'Olas del Océano Pacífico',
        author: '@oceanwaves',
        description: 'El ritmo hipnótico de las olas rompiendo en la costa #oceano #olas #relajante',
        type: 'youtube'
    },
    {
        src: 'https://www.youtube.com/embed/4iY4lUqEf9U?autoplay=1&mute=1&loop=1&playlist=4iY4lUqEf9U',
        title: 'Bosque Encantado al Amanecer',
        author: '@forestdreams',
        description: 'La niebla matutina baila entre los árboles antiguos #bosque #amanecer #mágico',
        type: 'youtube'
    },
    {
        src: 'https://www.youtube.com/embed/3nKKK9-_7R8?autoplay=1&mute=1&loop=1&playlist=3nKKK9-_7R8',
        title: 'Cascada Escondida',
        author: '@waterfalls',
        description: 'Agua cristalina cayendo desde las alturas en perfecta armonía #cascada #agua #naturaleza',
        type: 'youtube'
    }
];

// Función para obtener lista de videos
function getVideos() {
    const videosDir = path.join(__dirname, 'public', 'videos');

    try {
        // Verificar si el directorio existe
        if (!fs.existsSync(videosDir)) {
            console.log('Directorio de videos no existe, usando videos por defecto');
            return DEFAULT_VIDEOS;
        }

        // Leer archivos del directorio
        const files = fs.readdirSync(videosDir);

        // Filtrar solo archivos de video válidos
        const videoFiles = files.filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.mp4', '.webm', '.mov', '.avi'].includes(ext) && file.startsWith('video-');
        });

        // Mapear archivos a objetos de video
        const videos = videoFiles.map(file => {
            try {
                const stats = fs.statSync(path.join(videosDir, file));
                return {
                    src: '/videos/' + file,
                    title: sanitizeString(file.replace(/\.[^/.]+$/, "").replace(/video-\d+-/, "Video ")),
                    author: '@usuario',
                    description: 'Video subido por la comunidad',
                    type: 'local',
                    size: stats.size,
                    uploadedAt: stats.mtime
                };
            } catch (error) {
                console.error(`Error al procesar archivo ${file}:`, error);
                return null;
            }
        }).filter(video => video !== null);

        // Retornar videos subidos o videos por defecto si no hay ninguno
        return videos.length > 0 ? videos : DEFAULT_VIDEOS;

    } catch (error) {
        console.error('Error al leer directorio de videos:', error);
        return DEFAULT_VIDEOS;
    }
}

// Configurar multer para subida de videos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public', 'videos');
        try {
            // Crear directorio si no existe
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }
            cb(null, uploadDir);
        } catch (error) {
            cb(new Error('Error al crear directorio de subida'));
        }
    },
    filename: function (req, file, cb) {
        try {
            // Generar nombre único y seguro para el archivo
            const timestamp = Date.now();
            const random = Math.round(Math.random() * 1E9);
            const ext = path.extname(file.originalname).toLowerCase();
            const safeName = `video-${timestamp}-${random}${ext}`;
            cb(null, safeName);
        } catch (error) {
            cb(new Error('Error al generar nombre de archivo'));
        }
    }
});

// Configuración de multer con validaciones mejoradas
const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        try {
            // Validar tipo MIME
            const allowedMimes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];
            if (!allowedMimes.includes(file.mimetype)) {
                return cb(new Error('Tipo de archivo no permitido. Solo videos MP4, WebM, MOV o AVI.'), false);
            }

            // Validar extensión del archivo
            const ext = path.extname(file.originalname).toLowerCase();
            const allowedExts = ['.mp4', '.webm', '.mov', '.avi'];
            if (!allowedExts.includes(ext)) {
                return cb(new Error('Extensión de archivo no permitida.'), false);
            }

            cb(null, true);
        } catch (error) {
            cb(new Error('Error al validar archivo'));
        }
    },
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB límite
        files: 1 // Solo 1 archivo por request
    }
});

// Middleware de manejo de errores de multer
function handleMulterError(err, req, res, next) {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'El archivo es demasiado grande. Máximo 50MB permitido.'
            });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                error: 'Demasiados archivos. Solo se permite 1 archivo por subida.'
            });
        }
    }

    if (err.message.includes('Tipo de archivo no permitido') ||
        err.message.includes('Extensión de archivo no permitida')) {
        return res.status(400).json({
            success: false,
            error: err.message
        });
    }

    next(err);
}

// Rutas
app.get('/', (req, res) => {
    try {
        const videos = getVideos();
        res.render('index', { videos });
    } catch (error) {
        console.error('Error en ruta GET /:', error);
        res.status(500).render('error', {
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error : {}
        });
    }
});

// Ruta para subir videos
app.post('/upload', uploadLimiter, upload.single('video'), handleMulterError, (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No se recibió ningún archivo'
            });
        }

        // Validar que el archivo se subió correctamente
        const filePath = path.join(__dirname, 'public', 'videos', req.file.filename);
        if (!fs.existsSync(filePath)) {
            return res.status(500).json({
                success: false,
                error: 'Error al guardar el archivo'
            });
        }

        console.log('Video subido exitosamente:', req.file.filename);

        res.json({
            success: true,
            message: 'Video subido correctamente',
            filename: req.file.filename,
            path: '/videos/' + req.file.filename,
            size: req.file.size
        });

    } catch (error) {
        console.error('Error en subida de video:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno al procesar la subida'
        });
    }
});

// Ruta para obtener lista actualizada de videos
app.get('/videos', (req, res) => {
    try {
        const videos = getVideos();
        res.json({
            success: true,
            videos: videos
        });
    } catch (error) {
        console.error('Error al obtener videos:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener lista de videos'
        });
    }
});

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
    console.error('Error no manejado:', err);

    // No exponer detalles de error en producción
    const isDevelopment = process.env.NODE_ENV === 'development';

    res.status(err.status || 500).json({
        success: false,
        error: isDevelopment ? err.message : 'Error interno del servidor',
        ...(isDevelopment && { stack: err.stack })
    });
});

// Middleware para rutas no encontradas
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Ruta no encontrada'
    });
});

// Manejo de señales de terminación
process.on('SIGTERM', () => {
    console.log('SIGTERM recibido, cerrando servidor...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT recibido, cerrando servidor...');
    process.exit(0);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📁 Archivos estáticos servidos desde: ${path.join(__dirname, 'public')}`);
    console.log(`🎬 Videos almacenados en: ${path.join(__dirname, 'public', 'videos')}`);
});