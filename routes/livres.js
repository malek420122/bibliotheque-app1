const express = require('express');
const router = express.Router();
const Livre = require('../models/Livre');

// GET /livres - Récupérer tous les livres avec filtres optionnels
router.get('/', async (req, res) => {
    try {
        const { disponible, genre, auteur, search, page = 1, limit = 10 } = req.query;
        
        // Construction du filtre
        let filter = {};
        
        if (disponible !== undefined) {
            filter.disponible = disponible === 'true';
        }
        
        if (genre) {
            filter.genre = genre;
        }
        
        if (auteur) {
            filter.auteur = new RegExp(auteur, 'i');
        }
        
        if (search) {
            filter.$or = [
                { titre: new RegExp(search, 'i') },
                { auteur: new RegExp(search, 'i') }
            ];
        }

        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort: { titre: 1 }
        };

        const livres = await Livre.find(filter)
            .limit(options.limit * 1)
            .skip((options.page - 1) * options.limit)
            .sort(options.sort);

        const total = await Livre.countDocuments(filter);

        res.json({
            livres,
            totalPages: Math.ceil(total / options.limit),
            currentPage: options.page,
            total
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Erreur lors de la récupération des livres', 
            error: error.message 
        });
    }
});

// GET /livres/:id - Récupérer un livre par ID
router.get('/:id', async (req, res) => {
    try {
        const livre = await Livre.findById(req.params.id);
        
        if (!livre) {
            return res.status(404).json({ message: 'Livre non trouvé' });
        }
        
        res.json(livre);
    } catch (error) {
        res.status(500).json({ 
            message: 'Erreur lors de la récupération du livre', 
            error: error.message 
        });
    }
});

// POST /livres - Créer un nouveau livre
router.post('/', async (req, res) => {
    try {
        const { titre, auteur, date_publication, genre, disponible, isbn } = req.body;
        
        const livre = new Livre({
            titre,
            auteur,
            date_publication,
            genre,
            disponible,
            isbn
        });

        const nouveauLivre = await livre.save();
        
        res.status(201).json({ 
            message: 'Livre ajouté avec succès', 
            livre: nouveauLivre 
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Données invalides', 
                error: error.message 
            });
        }
        if (error.code === 11000) {
            return res.status(400).json({ 
                message: 'Un livre avec cet ISBN existe déjà' 
            });
        }
        res.status(500).json({ 
            message: 'Erreur lors de l\'ajout du livre', 
            error: error.message 
        });
    }
});

// PUT /livres/:id - Mettre à jour un livre
router.put('/:id', async (req, res) => {
    try {
        const { titre, auteur, date_publication, genre, disponible, isbn } = req.body;
        
        const livre = await Livre.findByIdAndUpdate(
            req.params.id,
            { 
                titre, 
                auteur, 
                date_publication, 
                genre, 
                disponible, 
                isbn 
            },
            { 
                new: true, // Retourne le document mis à jour
                runValidators: true // Exécute les validateurs
            }
        );

        if (!livre) {
            return res.status(404).json({ message: 'Livre non trouvé' });
        }

        res.json({ 
            message: 'Livre mis à jour avec succès', 
            livre 
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Données invalides', 
                error: error.message 
            });
        }
        res.status(500).json({ 
            message: 'Erreur lors de la mise à jour du livre', 
            error: error.message 
        });
    }
});

// PATCH /livres/:id/disponibilite - Mettre à jour seulement la disponibilité
router.patch('/:id/disponibilite', async (req, res) => {
    try {
        const { disponible } = req.body;
        
        const livre = await Livre.findByIdAndUpdate(
            req.params.id,
            { disponible },
            { new: true }
        );

        if (!livre) {
            return res.status(404).json({ message: 'Livre non trouvé' });
        }

        res.json({ 
            message: `Livre marqué comme ${disponible ? 'disponible' : 'non disponible'}`,
            livre 
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Erreur lors de la mise à jour de la disponibilité', 
            error: error.message 
        });
    }
});

// DELETE /livres/:id - Supprimer un livre
router.delete('/:id', async (req, res) => {
    try {
        const livre = await Livre.findByIdAndDelete(req.params.id);
        
        if (!livre) {
            return res.status(404).json({ message: 'Livre non trouvé' });
        }
        
        res.json({ message: 'Livre supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ 
            message: 'Erreur lors de la suppression du livre', 
            error: error.message 
        });
    }
});

// GET /livres/stats/genres - Statistiques par genre
router.get('/stats/genres', async (req, res) => {
    try {
        const stats = await Livre.aggregate([
            {
                $group: {
                    _id: '$genre',
                    total: { $sum: 1 },
                    disponibles: {
                        $sum: { $cond: ['$disponible', 1, 0] }
                    }
                }
            },
            {
                $sort: { total: -1 }
            }
        ]);

        res.json(stats);
    } catch (error) {
        res.status(500).json({ 
            message: 'Erreur lors de la récupération des statistiques', 
            error: error.message 
        });
    }
});

module.exports = router;