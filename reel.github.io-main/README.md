# Reels App

Una aplicación web moderna para compartir y ver videos cortos estilo Instagram/TikTok, con énfasis en paisajes y contenido natural.

## 🚀 Características

### 🎬 Funcionalidades Principales
- **Visualización de Reels**: Videos verticales con auto-play al hacer scroll
- **Subida de Videos**: Sistema seguro de subida con validaciones
- **Interacciones**: Like, compartir, guardar y descargar videos
- **Videos de Ejemplo**: 5 reels de ejemplo sobre paisajes y naturaleza

### 🔒 Seguridad Implementada
- **Helmet**: Headers de seguridad HTTP
- **Rate Limiting**: Protección contra abuso (100 requests/15min, 10 uploads/hora)
- **Validación de Archivos**: Solo videos permitidos (MP4, WebM, MOV, AVI) hasta 50MB
- **Sanitización**: Limpieza de datos de entrada
- **Manejo de Errores**: Tratamiento robusto de errores sin exponer información sensible
- **Content Security Policy**: Protección contra XSS y otros ataques

### 🎨 Interfaz de Usuario
- **Diseño Moderno**: UI oscura con gradientes y animaciones
- **Responsive**: Optimizado para móviles y desktop
- **Accesibilidad**: Navegación por teclado y lectores de pantalla
- **UX Mejorada**: Indicadores de carga, mensajes de éxito/error

## 🛠️ Tecnologías

- **Backend**: Node.js + Express.js
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Templates**: EJS
- **File Upload**: Multer
- **Security**: Helmet, Express Rate Limit
- **Styling**: CSS Grid/Flexbox, Font Awesome icons

## 📦 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd reels-app
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno** (opcional)
   ```bash
   cp .env.example .env
   # Editar .env según sea necesario
   ```

4. **Ejecutar la aplicación**
   ```bash
   npm start
   # o para desarrollo
   npm run dev
   ```

5. **Acceder a la aplicación**
   ```
   http://localhost:3000
   ```

## 🔧 Configuración

### Variables de Entorno (.env)

```env
NODE_ENV=development
PORT=3000
MAX_FILE_SIZE=52428800  # 50MB en bytes
UPLOAD_RATE_LIMIT=10    # uploads por hora
REQUEST_RATE_LIMIT=100  # requests por 15 minutos
```

### Estructura del Proyecto

```
reels-app/
├── app.js                 # Servidor principal
├── views/
│   └── index.ejs         # Template principal
├── public/
│   └── videos/           # Directorio de videos subidos
├── package.json
├── README.md
└── .env.example
```

## 📁 API Endpoints

### GET /
- **Descripción**: Página principal con lista de videos
- **Respuesta**: HTML renderizado

### POST /upload
- **Descripción**: Subir un nuevo video
- **Body**: FormData con campo 'video'
- **Límites**: 50MB, tipos: MP4/WebM/MOV/AVI
- **Rate Limit**: 10 uploads/hora

### GET /videos
- **Descripción**: Obtener lista actualizada de videos
- **Respuesta**: JSON con array de videos

## 🛡️ Medidas de Seguridad

### Validaciones Implementadas
- ✅ **Rate Limiting**: Evita abuso del sistema
- ✅ **File Type Validation**: Solo archivos de video permitidos
- ✅ **File Size Limits**: Máximo 50MB por archivo
- ✅ **Path Traversal Protection**: Nombres de archivo sanitizados
- ✅ **Error Handling**: No exposición de información sensible
- ✅ **Input Sanitization**: Limpieza de datos de entrada
- ✅ **CSP Headers**: Protección contra XSS
- ✅ **Helmet Security**: Headers de seguridad completos

### Manejo de Errores
- **Cliente**: Mensajes de error amigables, indicadores de carga
- **Servidor**: Logging detallado, respuestas controladas
- **Archivos**: Validación antes de procesamiento
- **Red**: Timeouts y manejo de desconexiones

## 🎯 Uso de la Aplicación

### Para Usuarios
1. **Ver Videos**: Los reels se reproducen automáticamente al hacer scroll
2. **Interactuar**: Usar botones de like, compartir, guardar
3. **Subir Contenido**: Hacer clic en "Subir Video" y seleccionar archivo
4. **Descargar**: Botón de descarga disponible para videos locales

### Para Desarrolladores
- **Debugging**: Logs detallados en modo desarrollo
- **Testing**: Validaciones del lado cliente y servidor
- **Performance**: Optimización de carga de videos
- **SEO**: Meta tags y estructura semántica

## 🔍 Troubleshooting

### Problemas Comunes

**Error: "Tipo de archivo no permitido"**
- Verificar que el archivo sea MP4, WebM, MOV o AVI

**Error: "Archivo demasiado grande"**
- Reducir tamaño del video o comprimirlo

**Videos no se reproducen**
- Verificar conexión a internet (para videos de YouTube)
- Comprobar formato del video

**Error de subida**
- Verificar límites de rate limiting
- Comprobar conexión de red

## 📈 Mejoras Futuras

- [ ] Sistema de usuarios y autenticación
- [ ] Comentarios en videos
- [ ] Perfiles de usuario
- [ ] Categorías y hashtags
- [ ] Búsqueda y filtros
- [ ] Notificaciones push
- [ ] Compresión automática de videos
- [ ] CDN para distribución de contenido

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo LICENSE para más detalles.

## 🤝 Contribución

1. Fork el proyecto
2. Crear rama para feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📞 Soporte

Para soporte técnico o preguntas:
- Crear issue en GitHub
- Revisar documentación
- Verificar logs de la aplicación</content>
<parameter name="filePath">c:\Users\romeo\Downloads\reel.github.io-main\reel.github.io-main\README.md