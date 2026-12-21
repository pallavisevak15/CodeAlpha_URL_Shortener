const express = require('express');
const crypto = require('crypto');
const Url = require('../models/url');

const router = express.Router();

const ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function generateCode(length = 7) {
  const bytes = crypto.randomBytes(length);
  let code = '';

  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }

  return code;
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

router.post('/api/shorten', async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl || !isValidHttpUrl(originalUrl)) {
      return res.status(400).json({
        error: 'Please provide a valid http/https URL'
      });
    }

    let doc = await Url.findOne({ originalUrl });

    if (!doc) {
      let shortCode;
      let exists = true;

      while (exists) {
        shortCode = generateCode();
        exists = await Url.exists({ shortCode });
      }

      doc = await Url.create({ originalUrl, shortCode });
    }

    return res.status(201).json({
      originalUrl: doc.originalUrl,
      shortCode: doc.shortCode,
      shortUrl: `${process.env.BASE_URL}/${doc.shortCode}`
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/api/stats/:code', async (req, res) => {
  try {
    const doc = await Url.findOne({ shortCode: req.params.code });

    if (!doc) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    return res.json(doc);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const doc = await Url.findOneAndUpdate(
      { shortCode: req.params.code },
      { $inc: { clicks: 1 } }
    );

    if (!doc) {
      return res.status(404).send('Short URL not found');
    }

    return res.redirect(doc.originalUrl);
  } catch (error) {
    console.error(error);
    return res.status(500).send('Server error');
  }
});

module.exports = router;