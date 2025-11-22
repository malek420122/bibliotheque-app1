import mongoose from 'mongoose';

class Database {
  constructor() {
    this.isConnected = false;
  }

  async connect() {
    try {
      // Connexion au MongoDB Docker
      await mongoose.connect('mongodb://localhost:27017/bibliotheque', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      
      this.isConnected = true;
      console.log('✅ MongoDB Docker connecté avec succès !');
      console.log('📊 Base de données: bibliotheque');
      
    } catch (error) {
      console.error('❌ Erreur de connexion à MongoDB Docker:', error.message);
      console.log('💡 Vérifie que le conteneur Docker est démarré:');
      console.log('   docker ps');
      console.log('   docker start mongodb');
      this.isConnected = false;
      process.exit(1);
    }
  }

  getConnection() {
    return this.isConnected ? mongoose.connection : null;
  }
}

export default new Database();