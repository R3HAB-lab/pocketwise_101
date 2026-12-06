import { useEffect, useState } from 'react'

const categories = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Health',
  'Family',
  'Savings',
  'Other',
]

const initialData = {
  salary: 85000,
  savings: 180000,
  expenses: [],
}

const loadSavedData = () => {
  try {
    const saved = localStorage.getItem('pocketwise-data')
    if (!saved) return initialData
    const parsed = JSON.parse(saved)
    if (
      !parsed ||
      !Number.isFinite(Number(parsed.salary)) ||
      !Number.isFinite(Number(parsed.savings)) ||
      !Array.isArray(parsed.expenses)
    ) {
      return initialData
    }
    return {
      salary: Number(parsed.salary),
      savings: Number(parsed.savings),
      expenses: parsed.expenses.filter((item) =>
        item &&
        typeof item.title === 'string' &&
        typeof item.category === 'string' &&
        Number.isFinite(Number(item.amount))
      ),
    }
  } catch {
    return initialData
  }
}

const formatInr = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

function Icon({ name, size = 20 }) {
  const paths = {
    wallet: <><path d="M3 7.5h16v12H3z" /><path d="M3 7.5V5a2 2 0 0 1 2-2h12v4.5" /><path d="M15 11.5h4v4h-4a2 2 0 0 1 0-4Z" /></>,
    arrowUp: <><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></>,
    arrowDown: <><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></>,
    savings: <><path d="M5 11a7 7 0 0 1 14 0v2a7 7 0 0 1-14 0Z" /><path d="M8 11h8" /><path d="M9 7.5h6" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

const App = () => {
  const [data, setData] = useState(loadSavedData)
  const [showExpense, setShowExpense] = useState(false)
  const [showBudget, setShowBudget] = useState(false)
  const [expense, setExpense] = useState({
    title: '',
    category: 'Food & Dining',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    fromSavings: false,
  })

  useEffect(() => {
    try {
      localStorage.setItem('pocketwise-data', JSON.stringify(data))
    } catch {
      // The app remains usable when browser storage is unavailable.
    }
  }, [data])

  useEffect(() => {
    if (!showExpense && !showBudget) return undefined
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowExpense(false)
        setShowBudget(false)
      }
    }
    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [showExpense, showBudget])

  const regularExpenses = data.expenses
    .filter((item) => !item.fromSavings)
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const savingsDeductions = data.expenses
    .filter((item) => item.fromSavings)
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const categoryTotals = data.expenses.reduce((totals, item) => {
    totals[item.category] = (totals[item.category] || 0) + Number(item.amount)
    return totals
  }, {})
  const netBalance = data.salary - regularExpenses
  const remainingSavings = data.savings - savingsDeductions
  const savingsProgress = data.savings > 0
    ? Math.max(0, Math.min(100, (remainingSavings / data.savings) * 100))
    : 0
  const currentMonth = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date()).toUpperCase()

  const addExpense = (event) => {
    event.preventDefault()
    if (!expense.title.trim() || !expense.amount) return
    setData((current) => ({
      ...current,
      expenses: [
        { ...expense, id: Date.now(), amount: Number(expense.amount) },
        ...current.expenses,
      ],
    }))
    setExpense({
      title: '',
      category: 'Food & Dining',
      amount: '',
      date: new Date().toISOString().slice(0, 10),
      fromSavings: false,
    })
    setShowExpense(false)
  }

  const deleteExpense = (id) => {
    setData((current) => ({
      ...current,
      expenses: current.expenses.filter((item) => item.id !== id),
    }))
  }

  const updateBudget = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setData((current) => ({
      ...current,
      salary: Number(form.get('salary')),
      savings: Number(form.get('savings')),
    }))
    setShowBudget(false)
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">P</div>
          <span>PocketWise</span>
        </div>
        <nav aria-label="Main navigation">
          <button className="nav-item active" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><span className="nav-icon">⌂</span>Overview</button>
          <button className="nav-item" type="button" onClick={() => document.getElementById('spending')?.scrollIntoView({ behavior: 'smooth' })}><span className="nav-icon">↗</span>Transactions</button>
          <button className="nav-item" type="button" onClick={() => document.getElementById('savings')?.scrollIntoView({ behavior: 'smooth' })}><span className="nav-icon">◫</span>Savings</button>
        </nav>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">{currentMonth}</p>
            <h1>Good morning</h1>
          </div>
          <div className="header-actions">
            <button className="secondary-button" type="button" onClick={() => setShowBudget(true)}>Update budget</button>
            <button className="primary-button" type="button" onClick={() => setShowExpense(true)}>
              <Icon name="plus" size={18} /> Add expense
            </button>
          </div>
        </header>

        <section className="summary-grid" aria-label="Monthly summary">
          <article className="summary-card salary-card">
            <div className="card-heading">
              <span className="icon-box blue"><Icon name="wallet" /></span>
              <span>In-hand monthly salary</span>
            </div>
            <strong>{formatInr(data.salary)}</strong>
            <p className="positive"><Icon name="arrowUp" size={15} /> Salary credited</p>
          </article>

          <article className="summary-card">
            <div className="card-heading">
              <span className="icon-box amber"><Icon name="arrowDown" /></span>
              <span>Monthly spending</span>
            </div>
            <strong>{formatInr(regularExpenses)}</strong>
            <p>{data.expenses.filter((item) => !item.fromSavings).length} transactions</p>
          </article>

          <article className="summary-card accent-card">
            <div className="card-heading">
              <span className="icon-box green"><Icon name="savings" /></span>
              <span>Available balance</span>
            </div>
            <strong>{formatInr(netBalance)}</strong>
            <p>After monthly spending</p>
          </article>
        </section>

        <section className="main-grid">
          <article className="panel spending-panel" id="spending">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">THIS MONTH</p>
                <h2>Recent spending</h2>
              </div>
              <button className="text-button" type="button" onClick={() => document.getElementById('spending')?.scrollIntoView({ behavior: 'smooth' })}>View all</button>
            </div>
            {data.expenses.length > 0 && (
              <div className="category-totals" aria-label="Expense totals by category">
                {Object.entries(categoryTotals).map(([category, total]) => (
                  <div className="category-total" key={category}>
                    <span>{category}</span>
                    <strong>{formatInr(total)}</strong>
                  </div>
                ))}
              </div>
            )}
            <div className="transaction-list">
              {data.expenses.length === 0 ? (
                <p className="empty-state">No expenses added yet.</p>
              ) : data.expenses.map((item) => (
                <div className="transaction" key={item.id}>
                  <div className={`transaction-icon ${item.fromSavings ? 'saving' : ''}`}>
                    {item.category === 'Food & Dining' ? 'F' : item.category.charAt(0)}
                  </div>
                  <div className="transaction-info">
                    <strong>{item.title}</strong>
                    <span>{item.category} · {new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                  </div>
                  {item.fromSavings
                    ? <span className="savings-tag">Savings deducted</span>
                    : <span className="category-tag">Category total: {formatInr(categoryTotals[item.category])}</span>}
                  <strong className="transaction-amount">−{formatInr(item.amount)}</strong>
                  <button className="delete-button" type="button" onClick={() => deleteExpense(item.id)} aria-label={`Delete ${item.title}`}>
                    <Icon name="trash" size={17} />
                  </button>
                </div>
              ))}
            </div>
          </article>

          <article className="panel savings-panel" id="savings">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">TOTAL SAVINGS</p>
                <h2>Savings overview</h2>
              </div>
            </div>
            <div className="savings-ring" style={{ '--progress': `${savingsProgress}%` }}>
              <div>
                <span>Remaining</span>
                <strong>{formatInr(remainingSavings)}</strong>
              </div>
            </div>
            <div className="savings-stats">
              <div><span>Starting savings</span><strong>{formatInr(data.savings)}</strong></div>
              <div><span>Used from savings</span><strong className="red-text">−{formatInr(savingsDeductions)}</strong></div>
            </div>
          </article>
        </section>
      </section>

      {showExpense && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowExpense(false)}>
          <form className="modal" onSubmit={addExpense}>
            <div className="modal-heading">
              <div><p className="eyebrow">NEW TRANSACTION</p><h2>Add expense</h2></div>
              <button type="button" className="close-button" onClick={() => setShowExpense(false)}>×</button>
            </div>
            <label>Expense name<input value={expense.title} onChange={(e) => setExpense({ ...expense, title: e.target.value })} placeholder="e.g. Grocery shopping" required /></label>
            <div className="form-row">
              <label>Amount (₹)<input type="number" min="1" value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })} placeholder="0" required /></label>
              <label>Date<input type="date" value={expense.date} onChange={(e) => setExpense({ ...expense, date: e.target.value })} required /></label>
            </div>
            <label>Category<select value={expense.category} onChange={(e) => setExpense({ ...expense, category: e.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="check-row"><input type="checkbox" checked={expense.fromSavings} onChange={(e) => setExpense({ ...expense, fromSavings: e.target.checked })} /><span><strong>Deduct from savings</strong><small>This expense will reduce your savings balance</small></span></label>
            <button className="primary-button full-button" type="submit">Add expense</button>
          </form>
        </div>
      )}

      {showBudget && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowBudget(false)}>
          <form className="modal" onSubmit={updateBudget}>
            <div className="modal-heading">
              <div><p className="eyebrow">MONTHLY PLAN</p><h2>Update budget</h2></div>
              <button type="button" className="close-button" onClick={() => setShowBudget(false)}>×</button>
            </div>
            <label>Monthly salary (₹)<input name="salary" type="number" min="0" defaultValue={data.salary} required /></label>
            <label>Total savings (₹)<input name="savings" type="number" min="0" defaultValue={data.savings} required /></label>
            <button className="primary-button full-button" type="submit">Save changes</button>
          </form>
        </div>
      )}
    </main>
  )
}

export default App