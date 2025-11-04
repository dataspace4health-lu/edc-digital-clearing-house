import { Express } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { BASE_PATH } from "./loader";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Digital Clearing House API",
      version: "1.0.0",
      description: "API for Digital Clearing House service",
    },
    servers: [
      {
        url: `http://localhost:3001`,
        description: "Development server",
      },
    ],
  },
  apis: ["./src/routes/*.ts"],
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Express) => {
  const basePath = BASE_PATH || "";
  app.use(`${basePath}/api-docs`, swaggerUi.serve, swaggerUi.setup(specs));
};
