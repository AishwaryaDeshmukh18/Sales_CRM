import axios from 'axios'
import { opportunities, companies, contacts } from '../data/mockData.js'

const USE_MOCK = true // flip to false to use real Laravel API

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

export const opportunityService = {
  getAll: async (params = {}) => {
    if (USE_MOCK) {
      let data = [...opportunities]
      if (params.search) {
        const q = params.search.toLowerCase()
        data = data.filter(o => o.name.toLowerCase().includes(q) || o.company.toLowerCase().includes(q) || o.owner.toLowerCase().includes(q))
      }
      if (params.stage && params.stage !== 'all') data = data.filter(o => o.stage === params.stage)
      return { data, total: data.length }
    }
    const res = await api.get('/opportunities', { params })
    return res.data
  },
  getById: async (id) => {
    if (USE_MOCK) return opportunities.find(o => o.id === id) || null
    const res = await api.get(`/opportunities/${id}`)
    return res.data
  },
  create: async (payload) => {
    if (USE_MOCK) return { ...payload, id: `D-${Date.now()}` }
    const res = await api.post('/opportunities', payload)
    return res.data
  },
}

export const companyService = {
  getAll: async () => {
    if (USE_MOCK) return companies
    const res = await api.get('/companies')
    return res.data
  },
  getById: async (id) => {
    if (USE_MOCK) return companies.find(c => c.id === id) || null
    const res = await api.get(`/companies/${id}`)
    return res.data
  },
  update: async (id, payload) => {
    if (USE_MOCK) return { ...payload, id }
    const res = await api.put(`/companies/${id}`, payload)
    return res.data
  },
}

export const contactService = {
  getAll: async () => {
    if (USE_MOCK) return contacts
    const res = await api.get('/contacts')
    return res.data
  },
  getById: async (id) => {
    if (USE_MOCK) return contacts.find(c => c.id === id) || null
    const res = await api.get(`/contacts/${id}`)
    return res.data
  },
}

export default api
