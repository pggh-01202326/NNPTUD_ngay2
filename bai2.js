// Lưu trữ danh sách sản phẩm
let allProducts = [];
let currentSort = null;
let currentSearchTerm = '';

// Load và hiển thị sản phẩm từ db.json
async function loadProducts() {
    try {
        const response = await fetch('db.json');
        allProducts = await response.json();
        displayProducts(allProducts);
        setupSearch();
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        document.getElementById('productsContainer').innerHTML = 
            '<p style="text-align: center; color: red;">Không thể tải dữ liệu sản phẩm!</p>';
    }
}

// Hiển thị sản phẩm ra giao diện
function displayProducts(products) {
    const container = document.getElementById('productsContainer');
    
    if (products.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-5">
                    <i class="bi bi-inbox" style="font-size: 3rem;"></i>
                    <p class="mt-2">Không tìm thấy sản phẩm nào</p>
                </td>
            </tr>
        `;
        return;
    }
    
    container.innerHTML = products.map(product => `
        <tr>
            <td><img src="${product.images[0]}" alt="${product.title}" class="product-img"></td>
            <td><strong>${product.title}</strong></td>
            <td><small class="text-muted">${product.description}</small></td>
            <td><span class="badge bg-info">${product.category.name}</span></td>
            <td><span class="text-danger fw-bold">$${product.price}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" title="Sửa">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" title="Xóa">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Thiết lập tìm kiếm
function setupSearch() {
    const searchBox = document.getElementById('searchBox');
    searchBox.addEventListener('input', function(e) {
        currentSearchTerm = e.target.value.toLowerCase().trim();
        filterAndDisplayProducts();
    });
}

// Lọc sản phẩm theo từ khóa tìm kiếm
function filterProducts(searchTerm) {
    if (searchTerm === '') {
        return allProducts;
    } else {
        return allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm)
        );
    }
}

// Sắp xếp sản phẩm
function sortProducts(sortType) {
    currentSort = sortType;
    
    // Cập nhật trạng thái active cho nút
    document.querySelectorAll('.btn-group .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('button').classList.add('active');
    
    filterAndDisplayProducts();
}

// Lọc và hiển thị sản phẩm
function filterAndDisplayProducts() {
    let products = filterProducts(currentSearchTerm);
    
    // Áp dụng sắp xếp nếu có
    if (currentSort) {
        products = [...products]; // Clone array để không thay đổi original
        
        switch(currentSort) {
            case 'name-asc':
                products.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'name-desc':
                products.sort((a, b) => b.title.localeCompare(a.title));
                break;
            case 'price-asc':
                products.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                products.sort((a, b) => b.price - a.price);
                break;
        }
    }
    
    displayProducts(products);
}

// Tự động load khi trang được tải
loadProducts();
