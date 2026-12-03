import { Router } from "express";
import { authorizationByToken, authorizationPermission } from "../middleware/authorization-middleware";
import { importItems } from "../controllers/import-controller";

const importRouter = Router()

importRouter.get("/import", authorizationByToken, authorizationPermission, importItems)