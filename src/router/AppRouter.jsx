import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppShell from '../components/layout/AppShell.jsx'
import Home            from '../pages/Home.jsx'
import CompanyList     from '../pages/CompanyList.jsx'
import CompanyDetails  from '../pages/CompanyDetails.jsx'
import ContactList     from '../pages/ContactList.jsx'
import ContactDetails  from '../pages/ContactDetails.jsx'
import OpportunityList    from '../pages/OpportunityList.jsx'
import OpportunityDetails from '../pages/OpportunityDetails.jsx'
import Placeholder     from '../pages/Placeholder.jsx'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          {/* Main pages */}
          <Route path="/"                     element={<Home />} />

          {/* Company */}
          <Route path="/companies"            element={<CompanyList />} />
          <Route path="/companies/:id"        element={<CompanyDetails />} />
          <Route path="/company-details"      element={<CompanyDetails />} />
          <Route path="/company-details/:id"  element={<CompanyDetails />} />

          {/* Contacts */}
          <Route path="/contacts"             element={<ContactList />} />
          <Route path="/contacts/:id"         element={<ContactDetails />} />

          {/* Opportunities */}
          <Route path="/opportunities"               element={<OpportunityList />} />
          <Route path="/opportunities/:id"          element={<OpportunityDetails />} />
          <Route path="/opportunity-details"        element={<OpportunityDetails />} />
          <Route path="/opportunity-details/:id"    element={<OpportunityDetails />} />

          {/* Stubs */}
          <Route path="/pipeline"   element={<Placeholder title="Pipeline" />} />
          <Route path="/csv-import" element={<Placeholder title="CSV Import" />} />
          <Route path="/email"      element={<Placeholder title="Email" />} />
          <Route path="/leads"      element={<Placeholder title="Leads" />} />

          {/* Catch-all */}
          <Route path="*" element={<Placeholder title="Page Not Found" />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}
