import { Request, Response, NextFunction } from "express";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/appError";
import {
  findTransactionsWithPayments,
  findTopPayments,
  countAllPayments,
  countTodayPayments,
  getTotalPaymentsAmount,
  findPaymentsByDateRange,
} from "../services/payments.service";

// export const getAllPayments = catchAsync(async (req, res, next) => {
//   const { collectionName } = req.query;

//   if (!collectionName || typeof collectionName !== "string") {
//     return res.status(400).json({
//       status: "fail",
//       message: "Collection name is required",
//     });
//   }

//   const { transactions, totalTransactions, numOfPages } =
//     await findTransactionsWithPayments(collectionName, req.query);

//   res.status(200).json({
//     status: "success",
//     results: transactions.length,
//     totalTransactions,
//     numOfPages,
//     data: { transactions },
//   });
// });

export const getAllPayments = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { collectionName } = req.query;

    if (!collectionName || typeof collectionName !== "string") {
      return next(new AppError("Collection name is required", 400));
    }

    const result = await findTransactionsWithPayments(collectionName, req.query);

    res.status(200).json({
      status: "success",
      ...result, // transactions + pagination info
    });
  }
);


export const getAllPaymentTop5 = catchAsync(async (req, res) => {
  const payments = await findTopPayments(5);
  res.status(200).json({
    status: "success",
    results: payments.length,
    data: { payments },
  });
});

export const getAllPaymentsDashboard = catchAsync(async (req, res) => {
  const count = await countAllPayments();
  res.status(200).json({ status: "success", results: count });
});

export const getTodayPaymentsDashboard = catchAsync(async (req, res) => {
  const count = await countTodayPayments();
  res.status(200).json({ status: "success", results: count });
});

export const getTotalPaymentAmount = catchAsync(async (req, res) => {
  const total = await getTotalPaymentsAmount();
  res.status(200).json({ status: "success", totalAmount: total });
});

export const getPaymentsForDownload = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { from, to } = req.query;

    if (!from || !to) {
      return next(new AppError("From and To dates are required.", 400));
    }

    const payments = await findPaymentsByDateRange(
      from as string,
      to as string
    );

    if (!payments.length) {
      return next(
        new AppError("No payments found for the selected date range.", 404)
      );
    }

    res.status(200).json({
      status: "success",
      transactions: payments,
    });
  }
);
