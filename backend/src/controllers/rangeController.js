const HiddenRangeItem = require('../models/HiddenRangeItem');

const cleanIds = (value) => (Array.isArray(value) ? value : [])
  .filter((id) => typeof id === 'string' && /^range-[a-z0-9-]{1,150}$/.test(id))
  .slice(0, 1000);

async function hiddenIds() {
  return (await HiddenRangeItem.find().select('rangeId').lean()).map((item) => item.rangeId);
}

// @desc    IDs of range items the shop has removed from its site
// @route   GET /api/range/hidden
exports.getHidden = async (req, res) => {
  try {
    res.json({ hidden: await hiddenIds() });
  } catch (error) {
    res.status(500).json({ message: 'Could not load the range' });
  }
};

// @desc    Remove or restore range items (admin)
// @route   PATCH /api/range/hidden   { hide: [ids], show: [ids] }
exports.updateHidden = async (req, res) => {
  try {
    const hide = cleanIds(req.body?.hide);
    const show = cleanIds(req.body?.show);
    if (!hide.length && !show.length) return res.status(400).json({ message: 'No items to update' });
    const operations = hide.map((rangeId) => ({
      updateOne: { filter: { rangeId }, update: { $setOnInsert: { rangeId } }, upsert: true },
    }));
    if (show.length) operations.push({ deleteMany: { filter: { rangeId: { $in: show } } } });
    await HiddenRangeItem.bulkWrite(operations);
    res.json({ hidden: await hiddenIds() });
  } catch (error) {
    res.status(500).json({ message: 'Could not update the range' });
  }
};
