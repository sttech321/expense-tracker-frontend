import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyExpenseForm = {
  description: "",
  amount: "",
  category: "General",
  date: new Date().toISOString().slice(0, 10),
};

const emptyListForm = {
  name: "",
  description: "",
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

async function readJsonResponse(response) {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
}

function groupByCategory(expenses) {
  const totals = expenses.reduce((accumulator, expense) => {
    const key = expense.category || "General";
    accumulator[key] = (accumulator[key] || 0) + Number(expense.amount || 0);
    return accumulator;
  }, {});

  return Object.entries(totals)
    .map(([category, total]) => ({ category, total }))
    .sort((left, right) => right.total - left.total);
}

function getMonthlySeries(expenses) {
  const currentYear = new Date().getFullYear();
  const monthlyTotals = Array.from({ length: 12 }, (_, index) => ({
    month: monthNames[index].slice(0, 3),
    total: 0,
  }));

  expenses.forEach((expense) => {
    const date = new Date(expense.date);
    if (date.getFullYear() === currentYear) {
      monthlyTotals[date.getMonth()].total += Number(expense.amount || 0);
    }
  });

  return monthlyTotals;
}

function App() {
  const [lists, setLists] = useState([]);
  const [selectedListId, setSelectedListId] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);
  const [listForm, setListForm] = useState(emptyListForm);
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [appError, setAppError] = useState("");
  const [expenseError, setExpenseError] = useState("");
  const [listError, setListError] = useState("");
  const [toast, setToast] = useState("");
  const [isLoadingLists, setIsLoadingLists] = useState(true);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(false);

  const selectedList = lists.find((list) => list.id === selectedListId) || null;

  const categories = useMemo(
    () => ["all", ...new Set(expenses.map((expense) => expense.category))],
    [expenses],
  );

  const filteredExpenses = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return expenses
      .filter((expense) => selectedCategory === "all" || expense.category === selectedCategory)
      .filter((expense) => {
        if (selectedMonth === "all") {
          return true;
        }

        return new Date(expense.date).getMonth() + 1 === Number(selectedMonth);
      })
      .filter((expense) => {
        if (!normalizedSearch) {
          return true;
        }

        return expense.description.toLowerCase().includes(normalizedSearch);
      })
      .filter((expense) => !dateFrom || expense.date >= dateFrom)
      .filter((expense) => !dateTo || expense.date <= dateTo)
      .sort((left, right) => new Date(right.date) - new Date(left.date));
  }, [expenses, selectedCategory, selectedMonth, searchTerm, dateFrom, dateTo]);

  const totalExpenses = useMemo(
    () => lists.reduce((sum, list) => sum + Number(list.totalAmount || 0), 0),
    [lists],
  );
  const visibleTotal = filteredExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const selectedListTotal = selectedList ? Number(selectedList.totalAmount || 0) : 0;
  const selectedListCount = selectedList ? Number(selectedList.expenseCount || 0) : 0;
  const currentMonth = new Date().getMonth() + 1;
  const currentMonthTotal = expenses
    .filter((expense) => new Date(expense.date).getMonth() + 1 === currentMonth)
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const averageSpend = filteredExpenses.length > 0 ? visibleTotal / filteredExpenses.length : 0;
  const categoryBreakdown = useMemo(() => groupByCategory(filteredExpenses), [filteredExpenses]);
  const topCategory = categoryBreakdown[0] || null;
  const monthlySeries = useMemo(() => getMonthlySeries(expenses), [expenses]);
  const highestMonthValue = Math.max(...monthlySeries.map((item) => item.total), 0);

  useEffect(() => {
    loadLists();
  }, []);

  useEffect(() => {
    if (selectedListId !== null) {
      loadExpenses(selectedListId);
    } else {
      setExpenses([]);
    }
  }, [selectedListId]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setToast("");
    }, 2600);

    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  async function loadLists(preferredListId) {
    setIsLoadingLists(true);
    setAppError("");

    try {
      const data = await readJsonResponse(await fetch(`${API_BASE}/lists`));
      setLists(data);

      if (data.length === 0) {
        setSelectedListId(null);
        return;
      }

      const nextSelectedListId =
        preferredListId && data.some((list) => list.id === preferredListId)
          ? preferredListId
          : selectedListId && data.some((list) => list.id === selectedListId)
            ? selectedListId
            : data[0].id;

      setSelectedListId(nextSelectedListId);
    } catch (error) {
      setAppError(error.message);
    } finally {
      setIsLoadingLists(false);
    }
  }

  async function loadExpenses(listId) {
    setIsLoadingExpenses(true);
    setAppError("");

    try {
      const data = await readJsonResponse(await fetch(`${API_BASE}/lists/${listId}/expenses`));
      setExpenses(data.expenses || []);
    } catch (error) {
      setAppError(error.message);
      setExpenses([]);
    } finally {
      setIsLoadingExpenses(false);
    }
  }

  function resetExpenseForm() {
    setExpenseForm({
      ...emptyExpenseForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setEditingExpenseId(null);
    setExpenseError("");
  }

  function resetFilters() {
    setSelectedMonth("all");
    setSelectedCategory("all");
    setSearchTerm("");
    setDateFrom("");
    setDateTo("");
  }

  function handleExpenseFormChange(event) {
    const { name, value } = event.target;
    setExpenseForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleListFormChange(event) {
    const { name, value } = event.target;
    setListForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  async function handleCreateList(event) {
    event.preventDefault();
    const name = listForm.name.trim();
    const description = listForm.description.trim();

    if (!name) {
      setListError("List name is required.");
      return;
    }

    setListError("");

    try {
      const createdList = await readJsonResponse(
        await fetch(`${API_BASE}/lists`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, description }),
        }),
      );

      setListForm(emptyListForm);
      await loadLists(createdList.id);
      setToast(`List "${createdList.name}" created`);
    } catch (error) {
      setListError(error.message);
    }
  }

  async function handleExpenseSubmit(event) {
    event.preventDefault();

    if (!selectedListId) {
      setExpenseError("Create or select a list before adding expenses.");
      return;
    }

    const description = expenseForm.description.trim();
    const amount = Number(expenseForm.amount);

    if (!description) {
      setExpenseError("Description is required.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setExpenseError("Amount must be a positive number.");
      return;
    }

    if (!expenseForm.date) {
      setExpenseError("Date is required.");
      return;
    }

    const payload = {
      description,
      amount,
      category: expenseForm.category.trim() || "General",
      date: expenseForm.date,
    };

    try {
      if (editingExpenseId !== null) {
        await readJsonResponse(
          await fetch(`${API_BASE}/expenses/${editingExpenseId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }),
        );
        setToast("Expense updated successfully");
      } else {
        await readJsonResponse(
          await fetch(`${API_BASE}/lists/${selectedListId}/expenses`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }),
        );
        setToast("Expense added successfully");
      }

      resetExpenseForm();
      await Promise.all([loadLists(selectedListId), loadExpenses(selectedListId)]);
    } catch (error) {
      setExpenseError(error.message);
    }
  }

  function handleEdit(expense) {
    setEditingExpenseId(expense.id);
    setExpenseForm({
      description: expense.description,
      amount: String(expense.amount),
      category: expense.category,
      date: expense.date,
    });
    setExpenseError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(expenseId) {
    if (!window.confirm("Delete this expense?")) {
      return;
    }

    try {
      await readJsonResponse(
        await fetch(`${API_BASE}/expenses/${expenseId}`, {
          method: "DELETE",
        }),
      );

      if (editingExpenseId === expenseId) {
        resetExpenseForm();
      }

      await Promise.all([loadLists(selectedListId), loadExpenses(selectedListId)]);
      setToast("Expense deleted successfully");
    } catch (error) {
      setAppError(error.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Client-ready expense tracker</p>
          <h1>Keep every expense list clear, polished, and presentation-ready.</h1>
          <p className="hero-text">
            Build separate lists for teams, trips, or monthly budgets, then add
            expenses, filter results, and present clean summaries that are easy
            for clients to understand.
          </p>
        </div>

        <div className="stat-grid">
          <article className="stat-card coral">
            <span>Total tracked</span>
            <strong>{formatCurrency(totalExpenses)}</strong>
          </article>
          <article className="stat-card ink">
            <span>Current list</span>
            <strong>{selectedList ? selectedList.name : "Select one"}</strong>
          </article>
          <article className="stat-card sand">
            <span>Filtered total</span>
            <strong>{formatCurrency(visibleTotal)}</strong>
          </article>
          <article className="stat-card mist">
            <span>Top category</span>
            <strong>{topCategory ? topCategory.category : "None yet"}</strong>
          </article>
        </div>
      </section>

      {toast ? <div className="toast">{toast}</div> : null}
      {appError ? <p className="banner-error">{appError}</p> : null}

      <section className="workspace workflow-layout">
        <aside className="panel list-manager">
          <div className="panel-header compact-header">
            <div>
              <p className="panel-kicker">Step 1</p>
              <h2>Choose a list</h2>
              <p className="section-note">
                Separate expenses by client, department, project, or month.
              </p>
            </div>
          </div>

          <form className="list-form" onSubmit={handleCreateList}>
            <label>
              List name
              <input
                name="name"
                type="text"
                value={listForm.name}
                onChange={handleListFormChange}
                placeholder="April budget, Goa trip, Office expenses..."
              />
            </label>

            <label>
              Description
              <input
                name="description"
                type="text"
                value={listForm.description}
                onChange={handleListFormChange}
                placeholder="Optional note for this list"
              />
            </label>

            {listError ? <p className="form-error">{listError}</p> : null}

            <button className="primary-button" type="submit">
              Create list
            </button>
          </form>

          <div className="list-section-label">Existing lists</div>
          <div className="list-stack">
            {isLoadingLists ? (
              <p className="muted-copy">Loading lists...</p>
            ) : lists.length === 0 ? (
              <div className="empty-state compact">
                <h3>No lists yet.</h3>
                <p>Create your first list to start saving expenses in the database.</p>
              </div>
            ) : (
              lists.map((list) => (
                <button
                  key={list.id}
                  type="button"
                  className={`list-card ${selectedListId === list.id ? "active" : ""}`}
                  onClick={() => {
                    setSelectedListId(list.id);
                    resetFilters();
                    setAppError("");
                  }}
                >
                  <div className="list-card-top">
                    <strong>{list.name}</strong>
                    <span>{formatCurrency(list.totalAmount)}</span>
                  </div>
                  <p>{list.description || "No description"}</p>
                  <div className="list-card-footer">
                    <small>{list.expenseCount} expense(s)</small>
                    {selectedListId === list.id ? <em className="selected-chip">Selected</em> : null}
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className="main-column">
          <div className="panel selected-list-banner">
            <div>
              <p className="panel-kicker">Selected list</p>
              <h2>{selectedList ? selectedList.name : "Choose a list to begin"}</h2>
              <p className="section-note">
                {selectedList
                  ? `New expenses will be saved under "${selectedList.name}".`
                  : "Pick a list on the left to unlock the add expense form."}
              </p>
            </div>

            <div className="mini-stats">
              <div className="mini-stat">
                <span>Total</span>
                <strong>{formatCurrency(selectedListTotal)}</strong>
              </div>
              <div className="mini-stat">
                <span>Entries</span>
                <strong>{selectedListCount}</strong>
              </div>
              <div className="mini-stat">
                <span>This month</span>
                <strong>{formatCurrency(currentMonthTotal)}</strong>
              </div>
              <div className="mini-stat">
                <span>Average spend</span>
                <strong>{formatCurrency(averageSpend)}</strong>
              </div>
            </div>
          </div>

          <div className="dashboard-row">
            <section className="panel chart-panel">
              <div className="panel-header compact-header">
                <div>
                  <p className="panel-kicker">Monthly trend</p>
                  <h2>This year at a glance</h2>
                </div>
              </div>

              <div className="spark-bars">
                {monthlySeries.map((item) => (
                  <div className="spark-bar-col" key={item.month}>
                    <div
                      className="spark-bar"
                      style={{
                        height: `${highestMonthValue ? Math.max((item.total / highestMonthValue) * 140, item.total > 0 ? 10 : 4) : 4}px`,
                      }}
                      title={`${item.month}: ${formatCurrency(item.total)}`}
                    />
                    <span>{item.month}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel insight-panel">
              <div className="panel-header compact-header">
                <div>
                  <p className="panel-kicker">Category split</p>
                  <h2>Where the money goes</h2>
                </div>
              </div>

              {categoryBreakdown.length === 0 ? (
                <div className="empty-state compact">
                  <h3>No category data yet.</h3>
                  <p>Add a few expenses to show a spending breakdown.</p>
                </div>
              ) : (
                <div className="category-breakdown">
                  {categoryBreakdown.slice(0, 5).map((item) => {
                    const width = visibleTotal ? (item.total / visibleTotal) * 100 : 0;
                    return (
                      <div className="category-row" key={item.category}>
                        <div className="category-row-top">
                          <strong>{item.category}</strong>
                          <span>{formatCurrency(item.total)}</span>
                        </div>
                        <div className="category-track">
                          <div className="category-fill" style={{ width: `${width}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="main-grid">
            <div className="panel composer">
              <div className="panel-header compact-header">
                <div>
                  <p className="panel-kicker">Step 2</p>
                  <h2>{editingExpenseId !== null ? "Edit expense" : "Add expense"}</h2>
                  <p className="section-note">
                    {selectedList
                      ? `This form adds items into ${selectedList.name}.`
                      : "Select a list first, then use this form."}
                  </p>
                </div>
                {editingExpenseId !== null ? (
                  <button className="ghost-button" type="button" onClick={resetExpenseForm}>
                    Cancel edit
                  </button>
                ) : null}
              </div>

              <form className="expense-form" onSubmit={handleExpenseSubmit}>
                <label>
                  Description
                  <input
                    name="description"
                    type="text"
                    value={expenseForm.description}
                    onChange={handleExpenseFormChange}
                    placeholder="Coffee, rent, taxi..."
                    disabled={!selectedList}
                  />
                </label>

                <div className="split-fields">
                  <label>
                    Amount
                    <input
                      name="amount"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={expenseForm.amount}
                      onChange={handleExpenseFormChange}
                      placeholder="0.00"
                      disabled={!selectedList}
                    />
                  </label>

                  <label>
                    Date
                    <input
                      name="date"
                      type="date"
                      value={expenseForm.date}
                      onChange={handleExpenseFormChange}
                      disabled={!selectedList}
                    />
                  </label>
                </div>

                <label>
                  Category
                  <input
                    name="category"
                    type="text"
                    value={expenseForm.category}
                    onChange={handleExpenseFormChange}
                    placeholder="Food, Travel, Bills..."
                    disabled={!selectedList}
                  />
                </label>

                {expenseError ? <p className="form-error">{expenseError}</p> : null}

                <button className="primary-button" type="submit" disabled={!selectedList}>
                  {editingExpenseId !== null ? "Save changes" : "Add expense"}
                </button>
              </form>
            </div>

            <div className="panel ledger">
              <div className="panel-header review-header">
                <div>
                  <p className="panel-kicker">Step 3</p>
                  <h2>Review expenses</h2>
                  <p className="section-note">
                    Search, filter, and present the selected list clearly.
                  </p>
                </div>
              </div>

              <div className="filters filters-wide review-filters">
                <label>
                  Search
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search description"
                    disabled={!selectedList}
                  />
                </label>
                <label>
                  Month
                  <select
                    value={selectedMonth}
                    onChange={(event) => setSelectedMonth(event.target.value)}
                    disabled={!selectedList}
                  >
                    <option value="all">All months</option>
                    {monthNames.map((month, index) => (
                      <option key={month} value={index + 1}>
                        {month}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Category
                  <select
                    value={selectedCategory}
                    onChange={(event) => setSelectedCategory(event.target.value)}
                    disabled={!selectedList}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category === "all" ? "All categories" : category}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  From
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(event) => setDateFrom(event.target.value)}
                    disabled={!selectedList}
                  />
                </label>
                <label>
                  To
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(event) => setDateTo(event.target.value)}
                    disabled={!selectedList}
                  />
                </label>
              </div>

              <div className="review-summary">
                <div className="review-summary-card">
                  <span>Total shown</span>
                  <strong>{formatCurrency(visibleTotal)}</strong>
                </div>
                <div className="review-summary-card">
                  <span>Items shown</span>
                  <strong>{filteredExpenses.length}</strong>
                </div>
              </div>

              {!selectedList ? (
                <div className="empty-state feature-empty">
                  <h3>Select an expense list.</h3>
                  <p>Create or choose a list on the left. Then your client can see expenses, totals, and category insights here.</p>
                </div>
              ) : isLoadingExpenses ? (
                <p className="muted-copy">Loading expenses...</p>
              ) : filteredExpenses.length === 0 ? (
                <div className="empty-state feature-empty">
                  <h3>No expenses found for these filters.</h3>
                  <p>Try clearing the search or date filters, or add a new expense to this list.</p>
                  <button className="ghost-button" type="button" onClick={resetFilters}>
                    Clear filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="results-bar">
                    <span>{filteredExpenses.length} items shown</span>
                    <div className="results-bar-actions">
                      <button className="ghost-button small-button" type="button" onClick={resetFilters}>
                        Reset filters
                      </button>
                      <strong>Total: {formatCurrency(visibleTotal)}</strong>
                    </div>
                  </div>
                  <div className="expense-list">
                    {filteredExpenses.map((expense) => (
                      <article className="expense-card" key={expense.id}>
                        <div className="expense-main">
                          <div className="expense-topline">
                            <h3>{expense.description}</h3>
                            <span className="amount-pill">{formatCurrency(expense.amount)}</span>
                          </div>

                          <div className="expense-meta">
                            <span>{expense.date}</span>
                            <span className="dot" />
                            <span>{expense.category}</span>
                            <span className="dot" />
                            <span>ID #{expense.id}</span>
                          </div>
                        </div>

                        <div className="expense-actions">
                          <button type="button" className="secondary-button" onClick={() => handleEdit(expense)}>
                            Edit
                          </button>
                          <button type="button" className="danger-button" onClick={() => handleDelete(expense.id)}>
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

export default App;
