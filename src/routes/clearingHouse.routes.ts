import { Router } from "express";
import { createClearingHouseEntry } from "../controllers/clearingHouse.controller";

const router = Router();

/**
 * @swagger
 * /clearing-house/audit:
 *   post:
 *     summary: Create a new clearing house audit
 *     description: Processes a clearing house audit with data user, data holder, timestamp, and action information
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - datauser
 *               - dataholder
 *               - timestamp
 *               - action
 *             properties:
 *               datauser:
 *                 type: string
 *                 description: The data user identifier
 *                 example: "fdsfsd"
 *               dataholder:
 *                 type: string
 *                 description: The data holder identifier
 *                 example: "rwege"
 *               timestamp:
 *                 type: string
 *                 description: Timestamp of the action
 *                 example: "2025110312345"
 *               action:
 *                 type: string
 *                 description: The action being performed
 *                 example: "create blabla"
 *     responses:
 *       200:
 *         description: Successfully processed clearing house audit
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Clearing house audit processed successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     datauser:
 *                       type: string
 *                     dataholder:
 *                       type: string
 *                     timestamp:
 *                       type: string
 *                     action:
 *                       type: string
 *                     processedAt:
 *                       type: string
 *       400:
 *         description: Bad request - missing required fields
 *       500:
 *         description: Internal server error
 */
router.post("/clearing-house/audit", createClearingHouseEntry);

export default router;
