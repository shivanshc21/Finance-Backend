import Record from "../models/recordModel.js";

export const createRecord = async (req, res) => {
  try {
    const record = await Record.create({
      ...req.body,
      createdBy: req.user.id,
    });
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecords = async (req, res) => {
  try {
    const { type, category, page = 1, limit = 10 } = req.query;

    const query = { createdBy: req.user.id };
    if (type) query.type = type;
    if (category) query.category = category;

    const records = await Record.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort("-date");

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateRecord = async (req, res) => {
  try {
    const record = await Record.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });
    if (!record)
      return res
        .status(404)
        .json({ message: "Record not found or unauthorized" });

    Object.assign(record, req.body);
    await record.save();
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteRecord = async (req, res) => {
  try {
    const record = await Record.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });
    if (!record)
      return res
        .status(404)
        .json({ message: "Record not found or unauthorized" });

    await Record.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
