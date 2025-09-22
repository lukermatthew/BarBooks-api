import express from "express";
import {
  getAllPayments,
  getAllPaymentTop5,
  getAllPaymentsDashboard,
  getTodayPaymentsDashboard,
  getTotalPaymentAmount,
  getPaymentsForDownload,
} from "../controllers/payments.controller";

const router = express.Router();

/**
 * @route   GET /api/payments
 * @desc    Get all payments with filters, pagination, and lookup
 */
router.get("/payments", getAllPayments);

/**
 * @route   GET /api/payments/top5
 * @desc    Get the latest 5 payments
 */
router.get("/payments/top5", getAllPaymentTop5);

/**
 * @route   GET /api/payments/dashboard/total
 * @desc    Get total count of payments
 */
router.get("/payments/dashboard/total", getAllPaymentsDashboard);

/**
 * @route   GET /api/payments/dashboard/today
 * @desc    Get today’s payment count
 */
router.get("/payments/dashboard/today", getTodayPaymentsDashboard);

/**
 * @route   GET /api/payments/total-amount
 * @desc    Get total amount of all payments
 */
router.get("/payments/total-amount", getTotalPaymentAmount);

/**
 * @route   GET /api/payments/download
 * @desc    Download payments within date range (?from=YYYY-MM-DD&to=YYYY-MM-DD)
 */
router.get("/payments/download", getPaymentsForDownload);

export default router;
