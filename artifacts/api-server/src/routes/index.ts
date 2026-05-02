import { Router, type IRouter } from "express";
import healthRouter from "./health";
import biometricsRouter from "./biometrics";
import emotionalRouter from "./emotional";
import simulateRouter from "./simulate";
import planRouter from "./plan";
import agentRouter from "./agent";
import userRouter from "./user";
import historyRouter from "./history";

const router: IRouter = Router();

router.use(healthRouter);
router.use(biometricsRouter);
router.use(emotionalRouter);
router.use(simulateRouter);
router.use(planRouter);
router.use(agentRouter);
router.use(userRouter);
router.use(historyRouter);

export default router;
