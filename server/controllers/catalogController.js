import mongoose from 'mongoose';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createCatalogController(Model, label) {
  return {
    async getAll(req, res, next) {
      try {
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
        const filter = search
          ? { name: { $regex: escapeRegex(search), $options: 'i' } }
          : {};
        const docs = await Model.find(filter).sort({ createdAt: 1 });
        res.json(docs);
      } catch (err) {
        next(err);
      }
    },

    async getById(req, res, next) {
      try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
          return res.status(400).json({ message: `Invalid ${label} ID` });
        }
        const doc = await Model.findById(id);
        if (!doc) {
          return res.status(404).json({ message: `${label} not found` });
        }
        res.json(doc);
      } catch (err) {
        next(err);
      }
    },

    async create(req, res, next) {
      try {
        const doc = await Model.create(req.body);
        res.status(201).json(doc);
      } catch (err) {
        if (err.code === 11000) {
          return res.status(409).json({ message: `${label} with that name already exists` });
        }
        if (err.name === 'ValidationError') {
          return res.status(400).json({ message: err.message });
        }
        next(err);
      }
    },

    async update(req, res, next) {
      try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
          return res.status(400).json({ message: `Invalid ${label} ID` });
        }
        const doc = await Model.findByIdAndUpdate(id, req.body, {
          new: true,
          runValidators: true,
        });
        if (!doc) {
          return res.status(404).json({ message: `${label} not found` });
        }
        res.json(doc);
      } catch (err) {
        if (err.code === 11000) {
          return res.status(409).json({ message: `${label} with that name already exists` });
        }
        if (err.name === 'ValidationError') {
          return res.status(400).json({ message: err.message });
        }
        next(err);
      }
    },

    async remove(req, res, next) {
      try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
          return res.status(400).json({ message: `Invalid ${label} ID` });
        }
        const doc = await Model.findByIdAndDelete(id);
        if (!doc) {
          return res.status(404).json({ message: `${label} not found` });
        }
        res.json({ message: `${label} deleted`, id: doc._id });
      } catch (err) {
        next(err);
      }
    },
  };
}
