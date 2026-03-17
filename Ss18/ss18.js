let products = JSON.parse(localStorage.getItem("products")) || [];
let nextId = JSON.parse(localStorage.getItem("nextId")) || 1;
let editId = null;

const productForm = document.getElementById("productForm");
const productTableBody = document.getElementById("productTableBody");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const clearAllBtn = document.getElementById("clearAllBtn");

function saveToStorage() {
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("nextId", JSON.stringify(nextId));
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount);
}

function updateStats() {
    const totalProducts = products.length;
    const totalQuantity = products.reduce((sum, p) => sum + Number(p.quantity), 0);
    const totalValue = products.reduce((sum, p) => sum + (Number(p.price) * Number(p.quantity)), 0);

    document.getElementById("totalProducts").innerText = totalProducts;
    document.getElementById("totalQuantity").innerText = totalQuantity;
    document.getElementById("totalValue").innerText = formatCurrency(totalValue);
}

function renderProducts(data = products) {
    productTableBody.innerHTML = "";

    if (data.length === 0) {
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
        data.forEach(p => {
            const row = `
                <tr>
                    <td>${p.id}</td>
                    <td><strong>${p.name}</strong></td>
                    <td>${p.category}</td>
                    <td class="price">${formatCurrency(p.price)}</td>
                    <td class="quantity ${p.quantity < 10 ? 'low-stock' : ''}">${p.quantity}</td>
                    <td class="description" title="${p.description}">${p.description}</td>
                    <td>
                        <div class="action-buttons">
                            <button type="button" class="btn-edit" onclick="editProduct(${p.id})">✏️ Sửa</button>
                            <button type="button" class="btn-delete" onclick="deleteProduct(${p.id})">🗑️ Xóa</button>
                        </div>
                    </td>
                </tr>
            `;
            productTableBody.insertAdjacentHTML("beforeend", row);
        });
    }
    updateStats();
}

productForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("productCategory").value;
    const price = Number(document.getElementById("productPrice").value);
    const quantity = Number(document.getElementById("productQuantity").value);
    const description = document.getElementById("productDescription").value.trim();

    if (price < 0 || quantity < 0) {
        alert("Giá và số lượng phải lớn hơn hoặc bằng 0");
        return;
    }

    if (editId === null) {
        const newProduct = {
            id: nextId++,
            name,
            category,
            price,
            quantity,
            description
        };
        products.push(newProduct);
    } else {
        const index = products.findIndex(p => p.id === editId);
        if (index !== -1) {
            products[index] = { ...products[index], name, category, price, quantity, description };
        }
        resetForm();
    }

    saveToStorage();
    renderProducts();
    productForm.reset();
});

window.editProduct = function (id) {
    const p = products.find(prod => prod.id === id);
    if (!p) return;

    editId = id;
    document.getElementById("productName").value = p.name;
    document.getElementById("productCategory").value = p.category;
    document.getElementById("productPrice").value = p.price;
    document.getElementById("productQuantity").value = p.quantity;
    document.getElementById("productDescription").value = p.description;

    formTitle.innerText = "Chỉnh Sửa Sản Phẩm";
    submitBtn.innerText = "✅ Cập Nhật";
    cancelBtn.style.display = "inline-block";

    window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteProduct = function (id) {
    const product = products.find(p => p.id === id);
    if (confirm(`Bạn có chắc chắn muốn xóa "${product.name}"?`)) {
        products = products.filter(p => p.id !== id);
        if (editId === id) resetForm();
        saveToStorage();
        renderProducts();
    }
};

function resetForm() {
    editId = null;
    productForm.reset();
    formTitle.innerText = "Thêm Sản Phẩm Mới";
    submitBtn.innerText = "➕ Thêm Sản Phẩm";
    cancelBtn.style.display = "none";
}

cancelBtn.addEventListener("click", resetForm);

function filterAndSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    const filterValue = filterCategory.value;

    const filtered = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm);
        const matchCategory = filterValue === "" || p.category === filterValue;
        return matchSearch && matchCategory;
    });

    renderProducts(filtered);
}

searchInput.addEventListener("input", filterAndSearch);
filterCategory.addEventListener("change", filterAndSearch);

clearAllBtn.addEventListener("click", function () {
    if (confirm("⚠️ Bạn có chắc chắn muốn xóa TẤT CẢ sản phẩm không?")) {
        products = [];
        nextId = 1;
        saveToStorage();
        resetForm();
        renderProducts();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
});