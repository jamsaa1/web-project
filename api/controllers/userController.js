import {
  searchUsers,
  getPublicUserById
} from '../models/userModel.js'

import { getPublicReviewsByUser } from '../models/reviewModel.js'

export async function getUsers(req, res, next) {
  try {
    const searchTerm = req.query.search

    if (typeof searchTerm !== 'string' || !searchTerm.trim()) {
      return res.status(400).json({
        message: 'Anna haettava käyttäjänimi.'
      })
    }

    if (searchTerm.trim().length > 50) {
      return res.status(400).json({
        message: 'Hakusana on liian pitkä.'
      })
    }

    const users = await searchUsers(searchTerm.trim())

    res.json({ users })
  } catch (error) {
    next(error)
  }
}

export async function getPublicUser(req, res, next) {
  try {
    const userId = Number(req.params.id)

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(400).json({
        message: 'Virheellinen käyttäjän ID.'
      })
    }

    const user = await getPublicUserById(userId)

    if (!user) {
      return res.status(404).json({
        message: 'Käyttäjän profiilia ei löytynyt.'
      })
    }

    res.json({ user })
  } catch (error) {
    next(error)
  }
}

// hakee julkisen käyttäjän julkiset arvostelut
export async function getPublicUserReviews(req, res, next) {
  try {
    const userId = Number(req.params.id)

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(400).json({
        message: 'Virheellinen käyttäjän ID.'
      })
    }

    const user = await getPublicUserById(userId)

    if (!user) {
      return res.status(404).json({
        message: 'Käyttäjän profiilia ei löytynyt.'
      })
    }

    const reviews = await getPublicReviewsByUser(userId)

    res.json({ reviews })
  } catch (error) {
    next(error)
  }
}