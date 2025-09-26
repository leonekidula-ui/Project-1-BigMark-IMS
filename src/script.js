const apiURL = 'http://localhost:3000/items';

const itemsContainer = document.getElementById('itemsContainer');
const itemForm = document.getElementById('itemForm');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutItem = document.getElementById('checkoutItem');

async function fetchItems() {
  const res = await fetch(apiURL);
  const items = await res.json();
  displayItems(items);
  populateCheckout(items);
}

function displayItems(items) {
  itemsContainer.innerHTML = '';
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <h4>${item.name}</h4>
      <p>Buying: ${item.buyingPrice}</p>
      <p>Selling: ${item.sellingPrice}</p>
      <p>Stock: ${item.stock}</p>
      <button onclick="editItem(${item.id})">Edit</button>
      <button onclick="deleteItem(${item.id})">Delete</button>
    `;
    itemsContainer.appendChild(card);
  });
}

function populateCheckout(items) {
  checkoutItem.innerHTML = '';
  items.forEach(item => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = `${item.name} (Stock: ${item.stock})`;
    checkoutItem.appendChild(option);
  });
}

itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('itemId').value;
  const name = document.getElementById('itemName').value;
  const buyingPrice = +document.getElementById('buyingPrice').value;
  const sellingPrice = +document.getElementById('sellingPrice').value;
  const stock = +document.getElementById('stock').value;
  const image = document.getElementById('image').value;

  const itemData = { name, buyingPrice, sellingPrice, stock, image };

  if (id) {
    await fetch(`${apiURL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...itemData, id: +id })
    });
  } else {
    await fetch(apiURL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData)
    });
  }
  itemForm.reset();
  fetchItems();
});

checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const itemId = checkoutItem.value;
  const quantity = +document.getElementById('checkoutQuantity').value;
  
  const res = await fetch(`${apiURL}/${itemId}`);
  const item = await res.json();

  if (quantity > item.stock) {
    alert('Not enough stock!');
    return;
  }

  const newStock = item.stock - quantity;
  const profit = buyingPrice - sellingPrice;
  await fetch(`${apiURL}/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stock: newStock })
  });

  checkoutForm.reset();
  fetchItems();
});

window.editItem = async (id) => {
  const res = await fetch(`${apiURL}/${id}`);
  const item = await res.json();

  document.getElementById('itemId').value = item.id;
  document.getElementById('itemName').value = item.name;
  document.getElementById('buyingPrice').value = item.buyingPrice;
  document.getElementById('sellingPrice').value = item.sellingPrice;
  document.getElementById('stock').value = item.stock;
  document.getElementById('image').value = item.image;
};


window.deleteItem = async (id) => {
  if (confirm('Delete this item?')) {
    await fetch(`${apiURL}/${id}`, { method: 'DELETE' });
    fetchItems();
  }
};

fetchItems();
