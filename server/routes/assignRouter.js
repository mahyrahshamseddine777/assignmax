import { Router } from "express";
import {
    addAssignment,
    getAssignmentList,
    getAssignment,
    updateAssignment,
    deleteAssignment
} from "../controllers/assignController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.post("/addAssignment", authMiddleware, addAssignment);

router.get("/getAssignmentList", authMiddleware, getAssignmentList);

router.get("/getAssignment/:id", authMiddleware, getAssignment);

router.patch("/updateAssignment/:id", authMiddleware, updateAssignment);

router.delete("/deleteAssignment/:id", authMiddleware, deleteAssignment);

export default router;