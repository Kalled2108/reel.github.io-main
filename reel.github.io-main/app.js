const express = require('express');
const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

app.get('/', (req,res)=>{
    const videos=[
        {src:'/videos/video1.mp4'},
        {src:'/videos/video2.mp4'}, 
        {src:'/videos/video3.mp4'}
    ];
    res.render('index', {videos});
});

app.listen(3000,()=>{
    console.log('servidor en http://localhost:3000');
});