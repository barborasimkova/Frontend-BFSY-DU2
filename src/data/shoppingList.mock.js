export const initialShoppingList = {
    id: "1",
    name: "Weekly Groceries",
    archived: false,
    members: [
      { userId: "u1", name: "You", role: "owner" },
      { userId: "u2", name: "Alice", role: "member" },
      { userId: "u3", name: "Petr", role: "member" },
    ],
    items: [
      { id: "i1", name: "Milk", done: false },
      { id: "i2", name: "Avocado", done: true },
      { id: "i3", name: "Apples", done: false },
    ],
  };
  
  export const currentUserRole = "owner";
  