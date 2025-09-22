import { FilterQuery, Types } from "mongoose";
import { getTransactionModel } from "../models/transaction.model";
import Payment from "../models/payment.model";

interface QueryParams {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  status?: string;
  search?: string;
  lockerId?: string;
  service?: string;
}

// export const findTransactionsWithPayments = async (
//   collectionName: string,
//   query: any
// ) => {
//   const { page, limit, search, startDate, endDate, transStatus } = query;

//   const Transaction = getTransactionModel(collectionName);
//   const filter: Record<string, any> = {};

//   // 🔎 Search
//   if (search && typeof search === "string") {
//     filter[
//       collectionName === "pitxdatas" ? "transNumber" : "refNum"
//     ] = { $regex: search, $options: "i" };
//   }

//   // 🟢 Filter by Status
//   if (transStatus && typeof transStatus === "string") {
//     filter.transStatus = {
//       $in: transStatus.split(",").map((status) => status.trim()),
//     };
//   }

//   // 📅 Date filtering
//   const dateFilter: Record<string, any> = {};
//   const dateField = collectionName === "pitxdatas" ? "dateCreated" : "timeIn";

//   if (startDate) dateFilter.$gte = new Date(startDate as string);
//   if (endDate) {
//     const end = new Date(endDate as string);
//     end.setDate(end.getDate() + 1);
//     dateFilter.$lte = end;
//   }
//   if (Object.keys(dateFilter).length) filter[dateField] = dateFilter;

//   // 🔗 Lookup with payments
//   const lookupFields =
//     collectionName === "pitxdatas"
//       ? { localField: "transNumber", foreignField: "transNumber" }
//       : collectionName === "ekdatas"
//       ? { localField: "refNum", foreignField: "id" }
//       : { localField: "refNum", foreignField: "transNumber" };

//   const aggregationPipeline: any[] = [
//     { $match: filter },
//     {
//       $lookup: {
//         from: "payments",
//         localField: lookupFields.localField,
//         foreignField: lookupFields.foreignField,
//         as: "paymentDetails",
//       },
//     },
//     { $unwind: { path: "$paymentDetails", preserveNullAndEmptyArrays: true } },
//     { $sort: { [dateField]: -1 } },
//   ];

//   // 📑 Pagination
//   let pageNum = 1;
//   let limitNum = 10;

//   if (page) pageNum = parseInt(page, 10);
//   if (limit) limitNum = parseInt(limit, 10);

//   if (!isNaN(pageNum) && !isNaN(limitNum)) {
//     const skip = (pageNum - 1) * limitNum;
//     aggregationPipeline.push({ $skip: skip }, { $limit: limitNum });
//   }

//   const transactions = await Transaction.aggregate(aggregationPipeline);
//   const totalTransactions = await Transaction.countDocuments(filter);
//   const numOfPages = Math.ceil(totalTransactions / limitNum);

//   return { transactions, totalTransactions, numOfPages };
// };


export const findTransactionsWithPayments = async (
  collectionName: string,
  query: QueryParams
) => {
  const Transaction = getTransactionModel(collectionName);

  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;

  const matchStage: any = {};

  // 🔍 Search filter
  if (query.search) {
    matchStage.$or = [
      { transNumber: { $regex: query.search, $options: "i" } },
      { refNum: { $regex: query.search, $options: "i" } },
    ];
  }

  // 📅 Date filter
  if (query.startDate || query.endDate) {
    const dateField =
      collectionName === "pitxdatas" ? "dateCreated" : "timeIn";
    matchStage[dateField] = {};
    if (query.startDate) matchStage[dateField].$gte = new Date(query.startDate);
    if (query.endDate) matchStage[dateField].$lte = new Date(query.endDate);
  }

  // ✅ Status filter
  if (query.status) matchStage.transStatus = query.status;

  // Locker filter
  if (query.lockerId) matchStage.lockerId = new Types.ObjectId(query.lockerId);

  // Service filter
  if (query.service) matchStage.service = query.service;

  // 🔗 Lookup fields
  const lookupFields =
    collectionName === "pitxdatas"
      ? { localField: "transNumber", foreignField: "transNumber" }
      : collectionName === "ekdatas"
      ? { localField: "refNum", foreignField: "id" }
      : collectionName === "padeldatas"
      ? { localField: "refNum", foreignField: "transNumber" }
      : { localField: "refNum", foreignField: "transNumber" };

  // 🗓 Sort field
  const sortField =
    collectionName === "pitxdatas" ? "dateCreated" : "timeIn";

  // 🚀 Aggregation pipeline
  const pipeline: any[] = [
    ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
    { $sort: { [sortField]: -1 } }, // sort by timeIn/dateCreated
    { $skip: skip },
    { $limit: limit },
    {
      $lookup: {
        from: "payments",
        localField: lookupFields.localField,
        foreignField: lookupFields.foreignField,
        as: "paymentDetails",
      },
    },
  ];

  const transactions = await Transaction.aggregate(pipeline);

  // Total count for pagination
  const total = await Transaction.countDocuments(matchStage);
  const totalPages = Math.ceil(total / limit);
  const recordsShown = transactions.length;
  const hasNextPage = page < totalPages;

  return {
    transactions,
    total,
    totalPages,
    recordsShown,
    page,
    limit,
    hasNextPage,
  };
};



export const findTopPayments = (limit = 5) =>
  Payment.find().sort({ createdAt: -1 }).limit(limit);

export const countAllPayments = () => Payment.countDocuments();

export const countTodayPayments = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return Payment.countDocuments({ createdAt: { $gte: start, $lte: end } });
};

export const getTotalPaymentsAmount = async () => {
  const result = await Payment.aggregate([
    { $addFields: { amount: { $toDouble: "$amount" } } },
    { $group: { _id: null, totalAmount: { $sum: "$amount" } } },
  ]);
  return result[0] ? result[0].totalAmount : 0;
};

export const findPaymentsByDateRange = (from: string, to: string) =>
  Payment.find({
    date: { $gte: new Date(from), $lte: new Date(to) },
  });
