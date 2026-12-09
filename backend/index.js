import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'
import MOCK_DATA from './MOCK_DATA.json' with { type: 'json' }

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(__dirname, 'MOCK_DATA.json')

let users = MOCK_DATA

const app = express()
app.use(cors())
app.use(express.json())

const saveUsers = () => {
  return new Promise((resolve, reject) => {
    fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2), (err) => {
      if (err) reject(err)
      else resolve()
    })
  })
}

const withoutPassword = (user) => {
  if (!user) return null
  const { password, ...safe } = user
  return safe
}

const createToken = (user) =>
  Buffer.from(JSON.stringify({ id: user.id, role: user.role })).toString('base64')

const authRequired = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Login required' })
  }

  try {
    const payload = JSON.parse(Buffer.from(header.slice(7), 'base64').toString())
    const user = users.find((u) => u.id === payload.id)
    if (!user) {
      return res.status(401).json({ error: 'Invalid token' })
    }
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

const adminRequired = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin only' })
  }
  next()
}

// AUTH
app.post('/api/auth/signup', async (req, res) => {
  const { first_name, last_name, email, password, gender } = req.body || {}

  if (!first_name || !last_name || !email || !password || !gender) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' })
  }

  const lastId = users[users.length - 1]?.id || 0
  const newUser = {
    id: lastId + 1,
    first_name,
    last_name,
    email,
    password,
    gender,
    role: 'user',
  }

  users.push(newUser)

  try {
    await saveUsers()
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }

  const safeUser = withoutPassword(newUser)
  return res.status(201).json({
    token: createToken(newUser),
    user: safeUser,
  })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' })
  }

  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  )

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  return res.json({
    token: createToken(user),
    user: withoutPassword(user),
  })
})

app.get('/api/auth/me', authRequired, (req, res) => {
  return res.json(withoutPassword(req.user))
})

// USERS — admin manages all
app.get('/api/users', authRequired, adminRequired, (req, res) => {
  return res.json(users.map(withoutPassword))
})

app.post('/api/users', authRequired, adminRequired, async (req, res) => {
  const { first_name, last_name, email, password, gender, role } = req.body || {}

  if (!first_name || !last_name || !email || !password || !gender) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' })
  }

  const lastId = users[users.length - 1]?.id || 0
  const newUser = {
    id: lastId + 1,
    first_name,
    last_name,
    email,
    password,
    gender,
    role: role === 'admin' ? 'admin' : 'user',
  }

  users.push(newUser)

  try {
    await saveUsers()
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }

  return res.status(201).json(withoutPassword(newUser))
})

app.route('/api/users/:id')
  .get(authRequired, (req, res) => {
    const id = Number(req.params.id)
    const user = users.find((u) => u.id === id)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({ error: 'Not allowed' })
    }

    return res.json(withoutPassword(user))
  })
  .put(authRequired, async (req, res) => {
    const id = Number(req.params.id)
    const index = users.findIndex((u) => u.id === id)

    if (index === -1) {
      return res.status(404).json({ error: 'User not found' })
    }

    const isAdmin = req.user.role === 'admin'
    const isSelf = req.user.id === id

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ error: 'Not allowed' })
    }

    const current = users[index]
    const {
      first_name = current.first_name,
      last_name = current.last_name,
      email = current.email,
      gender = current.gender,
      password,
      role,
    } = req.body || {}

    users[index] = {
      ...current,
      first_name,
      last_name,
      email,
      gender,
      password: password || current.password,
      role: isAdmin && role ? role : current.role,
    }

    try {
      await saveUsers()
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Internal server error' })
    }

    return res.json(withoutPassword(users[index]))
  })
  .patch(authRequired, async (req, res) => {
    const id = Number(req.params.id)
    const user = users.find((u) => u.id === id)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    const isAdmin = req.user.role === 'admin'
    const isSelf = req.user.id === id

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ error: 'Not allowed' })
    }

    const { role, password, ...rest } = req.body || {}
    Object.assign(user, rest)
    if (password) user.password = password
    if (isAdmin && role) user.role = role

    try {
      await saveUsers()
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Internal server error' })
    }

    return res.json(withoutPassword(user))
  })
  .delete(authRequired, adminRequired, async (req, res) => {
    const id = Number(req.params.id)
    const index = users.findIndex((u) => u.id === id)

    if (index === -1) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (req.user.id === id) {
      return res.status(400).json({ error: 'Cannot delete your own account' })
    }

    users.splice(index, 1)

    try {
      await saveUsers()
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Internal server error' })
    }

    return res.json({ message: 'User deleted' })
  })

app.listen(3000, () => {
  console.log('API listening on port 3000')
})