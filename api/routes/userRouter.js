import { Router } from 'express'
import {
  getUsers,
  getPublicUser,
  getPublicUserReviews
} from '../controllers/userController.js'

const router = Router()

router.get('/', getUsers)
router.get('/:id/reviews', getPublicUserReviews)
router.get('/:id', getPublicUser)

export default router
