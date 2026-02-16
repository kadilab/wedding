const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate, isAdmin } = require('../middleware/auth.middleware');
const { createTemplateValidation, paginationValidation } = require('../middleware/validation.middleware');
const { uploadSingle, uploadMultiple, handleUploadError } = require('../middleware/upload.middleware');
const { generateSlug, paginate, buildPaginationMeta } = require('../utils/helpers');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

/**
 * @route   GET /api/templates
 * @desc    Get all templates
 * @access  Public
 */
router.get('/', paginationValidation, async (req, res) => {
  try {
    const { skip, take, page, limit } = paginate(req.query.page, req.query.limit);
    const { category, premium, all } = req.query;

    // If 'all' is set, show all templates including inactive (for admin)
    const where = {
      ...(all !== 'true' && { isActive: true }),
      ...(category && { category }),
      ...(premium !== undefined && { isPremium: premium === 'true' })
    };

    const [templates, total] = await Promise.all([
      prisma.template.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          thumbnail: true,
          previewImage: true,
          category: true,
          isPremium: true,
          allowBackgroundChange: true,
          colorScheme: true,
          previewImages: true,
          config: true,
          createdAt: true,
          isActive: true,
          _count: {
            select: { weddings: true }
          }
        }
      }),
      prisma.template.count({ where })
    ]);

    res.json({
      templates,
      pagination: buildPaginationMeta(total, page, limit)
    });
  } catch (error) {
    logger.error('Get templates error:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * @route   GET /api/templates/categories
 * @desc    Get template categories
 * @access  Public
 */
router.get('/categories', async (req, res) => {
  const categories = [
    { value: 'classic', label: 'Classique', icon: '👑' },
    { value: 'modern', label: 'Moderne', icon: '✨' },
    { value: 'romantic', label: 'Romantique', icon: '💕' },
    { value: 'rustic', label: 'Rustique', icon: '🌿' },
    { value: 'minimalist', label: 'Minimaliste', icon: '⬜' },
    { value: 'luxury', label: 'Luxe', icon: '💎' }
  ];
  res.json({ categories });
});

/**
 * @route   GET /api/templates/:id
 * @desc    Get template by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const template = await prisma.template.findUnique({
      where: { id: req.params.id }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template non trouvé' });
    }

    res.json({ template });
  } catch (error) {
    logger.error('Get template error:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * @route   GET /api/templates/slug/:slug
 * @desc    Get template by slug
 * @access  Public
 */
router.get('/slug/:slug', async (req, res) => {
  try {
    const template = await prisma.template.findUnique({
      where: { slug: req.params.slug }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template non trouvé' });
    }

    res.json({ template });
  } catch (error) {
    logger.error('Get template by slug error:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * @route   POST /api/templates
 * @desc    Create template (Admin only)
 * @access  Private/Admin
 */
router.post('/', authenticate, isAdmin, createTemplateValidation, async (req, res) => {
  try {
    const { name, description, htmlContent, cssContent, category, isPremium, colorScheme, config, previewImage, allowBackgroundChange } = req.body;

    const slug = generateSlug(name);

    // Check for duplicate slug
    const existing = await prisma.template.findUnique({
      where: { slug }
    });

    if (existing) {
      return res.status(400).json({ error: 'Un template avec ce nom existe déjà' });
    }

    const template = await prisma.template.create({
      data: {
        name,
        slug,
        description,
        htmlContent,
        cssContent,
        previewImage,
        category: category || 'MODERN',
        isPremium: isPremium || false,
        allowBackgroundChange: allowBackgroundChange !== undefined ? allowBackgroundChange : true,
        colorScheme: colorScheme ? JSON.stringify(colorScheme) : null,
        config: config || null
      }
    });

    // Log creation
    await prisma.log.create({
      data: {
        userId: req.user.id,
        action: 'CREATE',
        entity: 'template',
        entityId: template.id,
        details: { name }
      }
    });

    res.status(201).json({
      message: 'Template créé avec succès',
      template
    });
  } catch (error) {
    logger.error('Create template error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du template' });
  }
});

/**
 * @route   PUT /api/templates/:id
 * @desc    Update template (Admin only)
 * @access  Private/Admin
 */
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { name, description, htmlContent, cssContent, category, isPremium, colorScheme, isActive, config, previewImage, allowBackgroundChange } = req.body;

    const template = await prisma.template.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(htmlContent !== undefined && { htmlContent }),
        ...(cssContent !== undefined && { cssContent }),
        ...(previewImage !== undefined && { previewImage }),
        ...(category && { category }),
        ...(isPremium !== undefined && { isPremium }),
        ...(colorScheme && { colorScheme: JSON.stringify(colorScheme) }),
        ...(config !== undefined && { config }),
        ...(isActive !== undefined && { isActive }),
        ...(allowBackgroundChange !== undefined && { allowBackgroundChange })
      }
    });

    // Log update
    await prisma.log.create({
      data: {
        userId: req.user.id,
        action: 'UPDATE',
        entity: 'template',
        entityId: template.id
      }
    });

    res.json({
      message: 'Template mis à jour',
      template
    });
  } catch (error) {
    logger.error('Update template error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
});

/**
 * @route   POST /api/templates/:id/thumbnail
 * @desc    Upload template thumbnail
 * @access  Private/Admin
 */
router.post('/:id/thumbnail', authenticate, isAdmin, uploadSingle('thumbnail'), handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucune image uploadée' });
    }

    const thumbnailPath = `/uploads/images/${req.file.filename}`;

    await prisma.template.update({
      where: { id: req.params.id },
      data: { thumbnail: thumbnailPath }
    });

    res.json({
      message: 'Thumbnail mis à jour',
      thumbnail: thumbnailPath
    });
  } catch (error) {
    logger.error('Upload thumbnail error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'upload' });
  }
});

/**
 * @route   POST /api/templates/:id/preview-images
 * @desc    Upload template preview images
 * @access  Private/Admin
 */
router.post('/:id/preview-images', authenticate, isAdmin, uploadMultiple('previewImages', 5), handleUploadError, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'Aucune image uploadée' });
    }

    const previewImages = req.files.map(file => `/uploads/images/${file.filename}`);

    // Get existing preview images
    const template = await prisma.template.findUnique({
      where: { id: req.params.id },
      select: { previewImages: true }
    });

    const existingImages = template?.previewImages || [];
    const allImages = [...existingImages, ...previewImages];

    await prisma.template.update({
      where: { id: req.params.id },
      data: { previewImages: allImages }
    });

    res.json({
      message: 'Images ajoutées',
      previewImages: allImages
    });
  } catch (error) {
    logger.error('Upload preview images error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'upload' });
  }
});

/**
 * @route   DELETE /api/templates/:id
 * @desc    Delete template (Admin only)
 * @access  Private/Admin
 */
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    // Check if template is in use
    const weddingsUsingTemplate = await prisma.wedding.count({
      where: { templateId: req.params.id }
    });

    if (weddingsUsingTemplate > 0) {
      // Soft delete instead
      await prisma.template.update({
        where: { id: req.params.id },
        data: { isActive: false }
      });
      return res.json({ message: 'Template désactivé (utilisé par des mariages existants)' });
    }

    await prisma.template.delete({
      where: { id: req.params.id }
    });

    // Log deletion
    await prisma.log.create({
      data: {
        userId: req.user.id,
        action: 'DELETE',
        entity: 'template',
        entityId: req.params.id
      }
    });

    res.json({ message: 'Template supprimé' });
  } catch (error) {
    logger.error('Delete template error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

/**
 * @route   POST /api/templates/:id/preview
 * @desc    Generate preview with sample data
 * @access  Public
 */
router.post('/:id/preview', async (req, res) => {
  try {
    const template = await prisma.template.findUnique({
      where: { id: req.params.id }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template non trouvé' });
    }

    // Sample data for preview
    const sampleData = {
      bride_name: req.body.brideName || 'Marie',
      groom_name: req.body.groomName || 'Jean',
      date: req.body.date || new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      time: req.body.time || '15:00',
      venue_name: req.body.venueName || 'Château de Versailles',
      venue_address: req.body.venueAddress || 'Place d\'Armes, 78000 Versailles',
      custom_message: req.body.customMessage || 'Nous serions honorés de votre présence',
      guest_name: 'Invité Test',
      table_number: 'VIP',
      qr_code: '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" alt="QR Code" style="width:120px;height:120px"/>',
      rsvp_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')
    };

    // Replace variables in template
    let html = template.htmlContent;
    Object.entries(sampleData).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    // Replace CSS
    html = html.replace('{{css_content}}', template.cssContent || '');

    res.json({ 
      preview: html,
      template: {
        id: template.id,
        name: template.name
      }
    });
  } catch (error) {
    logger.error('Preview template error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération du preview' });
  }
});

module.exports = router;
