import Record from "../models/recordModel.js";

export const getSummary = async (req, res) => {
  try {
    const summary = await Record.aggregate([
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    let income = 0,
      expense = 0;

    summary.forEach((s) => {
      if (s._id === "income") income = s.total;
      else expense = s.total;
    });

    res.json({
      totalIncome: income,
      totalExpenses: expense,
      netBalance: income - expense,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
