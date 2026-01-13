const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const multer = require('multer');
const xml2js = require('xml2js');
const JSZip = require('jszip');
const fs = require('fs');
const { StoryBlock, Event } = require('../models');

const upload = multer({ dest: 'uploads/' });

// Импорт KML/KMZ файлов
router.post('/import-kml', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }
    
    const { eventId } = req.body;
    let kmlContent;
    
    // Обработка KMZ (это ZIP архив)
    if (req.file.originalname.endsWith('.kmz')) {
      const zip = await JSZip.loadAsync(fs.readFileSync(req.file.path));
      const kmlFile = Object.keys(zip.files).find(name => name.endsWith('.kml'));
      if (!kmlFile) {
        return res.status(400).json({ error: 'KML файл не найден в архиве' });
      }
      kmlContent = await zip.files[kmlFile].async('string');
    } else {
      kmlContent = fs.readFileSync(req.file.path, 'utf8');
    }
    
    // Парсинг KML
    const parser = new xml2js.Parser();
    const result = await parser.parseStringPromise(kmlContent);
    
    const blocks = [];
    const kml = result.kml || result;
    const document = kml.Document?.[0] || kml.Folder?.[0] || kml;
    
    // Извлекаем Placemarks (точки интереса)
    const placemarks = document.Placemark || [];
    
    for (const placemark of placemarks) {
      const name = placemark.name?.[0] || 'Без названия';
      const description = placemark.description?.[0] || '';
      const point = placemark.Point?.[0]?.coordinates?.[0];
      
      if (point) {
        const [lng, lat] = point.split(',').map(Number);
        
        const block = await StoryBlock.create({
          eventId,
          name,
          description,
          lat,
          lng,
          type: 'arrival',
          radius: 50
        });
        
        blocks.push(block);
      }
    }
    
    // Удаляем временный файл
    fs.unlinkSync(req.file.path);
    
    res.json({ message: `Импортировано ${blocks.length} точек`, blocks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
