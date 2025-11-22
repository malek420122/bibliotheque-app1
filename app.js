import express from 'express';
import mongoose from 'mongoose';

const app = express();
const PORT = 3000;

app.use(express.json());

// Connexion directe à MongoDB Docker
async function connectToMongoDB() {
  try {
    await mongoose.connect('mongodb://localhost:27017/bibliotheque');
    console.log('✅ Connecté à MongoDB Docker avec succès!');
    return true;
  } catch (error) {
    console.log('❌ Erreur connexion MongoDB:', error.message);
    return false;
  }
}

// Schéma simple pour tester
const livreSchema = new mongoose.Schema({
  titre: String,
  auteur: String,
  disponible: Boolean
});

const Livre = mongoose.model('Livre', livreSchema);

// Routes de test
app.get('/', async (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  
  res.json({
    message: '🎉 API Bibliothèque avec MongoDB Docker!',
    mongodb: isConnected ? '🟢 Connecté' : '🔴 Déconnecté',
    docker: '✅ Conteneur MongoDB détecté'
  });
});

app.get('/livres', async (req, res) => {
  try {
    const livres = await Livre.find();
    res.json({
      success: true,
      data: livres,
      count: livres.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/livres', async (req, res) => {
  try {
    const { titre, auteur } = req.body;
    const nouveauLivre = new Livre({
      titre,
      auteur,
      disponible: true
    });
    
    const saved = await nouveauLivre.save();
    
    res.status(201).json({
      success: true,
      message: 'Livre ajouté avec succès!',
      data: saved
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
// DELETE - Supprimer un livre
app.delete('/livres/:id', async (req, res) => {
  try {
    const livre = await Livre.findByIdAndDelete(req.params.id);
    
    if (!livre) {
      return res.status(404).json({
        success: false,
        message: 'Livre non trouvé'
      });
    }
    
    res.json({
      success: true,
      message: 'Livre supprimé avec succès!',
      data: livre
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Démarrer l'application
async function startServer() {
  const connected = await connectToMongoDB();
  
  if (!connected) {
    console.log('❌ Impossible de démarrer sans MongoDB');
    return;
  }

  app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('🚀 SERVEUR DÉMARRÉ!');
    console.log(`📡 http://localhost:${PORT}`);
    console.log('💾 MongoDB Docker: ✅ Connecté');
    console.log('='.repeat(50));
  });
}

startServer();