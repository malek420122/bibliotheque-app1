const mongoose = require('mongoose');

const livreSchema = new mongoose.Schema({
    titre: {
        type: String,
        required: [true, 'Le titre est obligatoire'],
        trim: true,
        maxLength: [100, 'Le titre ne peut pas dépasser 100 caractères']
    },
    auteur: {
        type: String,
        required: [true, "L'auteur est obligatoire"],
        trim: true,
        maxLength: [50, "Le nom de l'auteur ne peut pas dépasser 50 caractères"]
    },
    date_publication: {
        type: Date,
        required: [true, 'La date de publication est obligatoire'],
        validate: {
            validator: function(date) {
                return date <= new Date();
            },
            message: 'La date de publication ne peut pas être dans le futur'
        }
    },
    genre: {
        type: String,
        required: [true, 'Le genre est obligatoire'],
        enum: {
            values: ['Fiction', 'Science-Fiction', 'Fantasy', 'Romance', 'Policier', 'Historique', 'Biographie', 'Dystopie', 'Jeunesse', 'Other'],
            message: 'Genre non valide'
        }
    },
    disponible: {
        type: Boolean,
        default: true
    },
    isbn: {
        type: String,
        unique: true,
        sparse: true,
        match: [/^(?:\d{10}|\d{13})$/, 'ISBN doit être 10 ou 13 chiffres']
    }
}, {
    timestamps: true // Ajoute createdAt et updatedAt automatiquement
});

// Index pour améliorer les performances des recherches
livreSchema.index({ titre: 'text', auteur: 'text' });
livreSchema.index({ genre: 1 });
livreSchema.index({ disponible: 1 });

module.exports = mongoose.model('Livre', livreSchema);