import { Express } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { BASE_PATH } from "./loader";

export const setupSwagger = (app: Express) => {
  const basePath = BASE_PATH || "";
  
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
          url: `http://localhost:3001${basePath}`,
          description: "Development server",
        },
      ],
    },
    apis: [
      "./src/routes/*.ts",
      "./dist/routes/*.js",
      __dirname + "/../routes/*.ts",
      __dirname + "/../routes/*.js"
    ],
  };

  const specs = swaggerJsdoc(options);
  app.use(`${basePath}/api-docs`, swaggerUi.serve, swaggerUi.setup(specs));
};
