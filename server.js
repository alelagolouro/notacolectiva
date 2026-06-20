const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Permite que tu web portfolio se conecte sin bloqueos de seguridad
app.use(cors());
app.use(express.json());

// Conexión a tu caja fuerte de MongoDB (usará la variable secreta de Render)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('¡Conexión exitosa a la base de datos!'))
  .catch(err => console.error('Error al conectar a MongoDB:', err));

// Creamos el "molde" de cómo se guarda la nota
const notaSchema = new mongoose.Schema({
  texto: String
});
const Nota = mongoose.model('Nota', notaSchema);

// PUERTA 1: Cuando la web pide leer la nota al arrancar
app.get('/nota', async (req, res) => {
  try {
    let nota = await Nota.findOne();
    // Si no hay nota creada aún, devolvemos un texto en blanco
    if (!nota) {
      nota = new Nota({ texto: '' });
      await nota.save();
    }
    res.json({ texto: nota.texto });
  } catch (error) {
    res.status(500).json({ error: 'Error al leer la nota' });
  }
});

// PUERTA 2: Cuando alguien pulsa "Guardar" en el post-it amarillo
app.post('/nota', async (req, res) => {
  try {
    let nota = await Nota.findOne();
    if (!nota) {
      nota = new Nota({ texto: req.body.texto });
    } else {
      nota.texto = req.body.texto; // Sobrescribe el texto anterior
    }
    await nota.save();
    res.json({ mensaje: '¡Nota guardada para todo el mundo!' });
  } catch (error) {
    res.status(500).json({ error: 'Error al guardar la nota' });
  }
});

// Arrancar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`El servidor de la nota está corriendo en el puerto ${PORT}`);
});