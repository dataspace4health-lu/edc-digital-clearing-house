import { Request, Response } from "express";
import { ClearingHouseRequest } from "../types/request.types";

export const createClearingHouseEntry = (req: Request, res: Response) => {
  try {
    const requestBody: ClearingHouseRequest = req.body;

    // Validate required fields
    if (
      !requestBody.datauser ||
      !requestBody.dataholder ||
      !requestBody.timestamp ||
      !requestBody.action
    ) {
      console.log("request", requestBody);
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: datauser, dataholder, timestamp, action",
      });
    }

    // Print the input (as requested for simple implementation)
    console.log("Received Clearing House Entry:");
    console.log("Data User:", requestBody.datauser);
    console.log("Data Holder:", requestBody.dataholder);
    console.log("Timestamp:", requestBody.timestamp);
    console.log("Action:", requestBody.action);
    console.log("Full Request Body:", JSON.stringify(requestBody, null, 2));

    // Respond with success
    res.status(200).json({
      success: true,
      message: "Clearing house entry processed successfully",
      data: {
        datauser: requestBody.datauser,
        dataholder: requestBody.dataholder,
        timestamp: requestBody.timestamp,
        action: requestBody.action,
        processedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error processing clearing house entry:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
