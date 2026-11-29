import { Router } from 'express'
import {
  getUsers,
  getPublicUser
} from '../controllers/userController.js'

const router = Router()

router.get('/', getUsers)
router.get('/:id', getPublicUser)

export default router
