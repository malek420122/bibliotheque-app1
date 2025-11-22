const mongoose = require('mongoose');
const Livre = require('../models/Livre');

const livresInit = [
    {
        titre: "Le Petit Prince",
        auteur: "Antoine de Saint-Exupéry",
        date_publication: new Date("1943-04-06"),
        genre: "Fiction",
        disponible: true
    },
    {
        titre: "1984",
        auteur: "George Orwell",
        date_publication: new Date("1949-06-08"),
        genre: "Dystopie",
        disponible: true
    },
    {
        titre: "Harry Potter à l'école des sorciers",
        auteur: "J.K. Rowling",
        date_publication: new Date("1997-06-26"),
        genre: "Fantasy",
        disponible: false
    }
];

const initDatabase = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/bibliotheque', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        await Livre.deleteMany({});
        await Livre.insertMany(livresInit);
        
        console.log('Base de données initialisée avec succès !');
        console.log(`${livresInit.length} livres ont été ajoutés.`);
        
        process.exit(0);
    } catch (error) {
        console.error('Erreur lors de l\'initialisation:', error);
        process.exit(1);
    }
};

initDatabase();