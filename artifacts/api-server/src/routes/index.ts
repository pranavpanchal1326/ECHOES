import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import familiesRouter from "./families";
import eldersRouter from "./elders";
import interviewRouter from "./interview";
import portraitRouter from "./portrait";
import askRouter from "./ask";
import clipsRouter from "./clips";
import vaultRouter from "./vault";
import griefRouter from "./grief";
import lettersRouter from "./letters";
import journalRouter from "./journal";
import memoryRouter from "./memory";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(familiesRouter);
router.use(eldersRouter);
router.use(interviewRouter);
router.use(portraitRouter);
router.use(askRouter);
router.use(clipsRouter);
router.use(vaultRouter);
router.use(griefRouter);
router.use(lettersRouter);
router.use(journalRouter);
router.use(memoryRouter);

export default router;
