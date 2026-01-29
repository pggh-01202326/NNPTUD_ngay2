const API_URL = 'http://localhost:3000';
let allPosts = [];
let allComments = [];
let currentSort = null;
let currentSearchTerm = '';
let selectedPostId = null;

// Load posts từ API
async function loadPosts() {
    try {
        const response = await fetch(`${API_URL}/posts`);
        allPosts = await response.json();
        displayPosts(allPosts);
        setupSearch();
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        document.getElementById('postsContainer').innerHTML = 
            '<tr><td colspan="7" class="text-center text-danger">Không thể tải dữ liệu! Hãy chắc chắn json-server đang chạy.</td></tr>';
    }
}

// Lấy maxId hiện tại
function getMaxId(items) {
    if (items.length === 0) return 0;
    return Math.max(...items.map(item => parseInt(item.id)));
}

// Hiển thị posts
function displayPosts(posts) {
    const container = document.getElementById('postsContainer');
    
    if (posts.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted py-5">
                    <i class="bi bi-inbox" style="font-size: 3rem;"></i>
                    <p class="mt-2">Không tìm thấy sản phẩm nào</p>
                </td>
            </tr>
        `;
        return;
    }
    
    container.innerHTML = posts.map(post => {
        const deletedClass = post.isDeleted ? 'text-decoration-line-through text-muted' : '';
        return `
        <tr class="${deletedClass}">
            <td><img src="${post.image}" alt="${post.title}" class="product-img"></td>
            <td><strong>${post.title}</strong></td>
            <td><small>${post.description}</small></td>
            <td><span class="badge bg-info">${post.category}</span></td>
            <td><span class="text-danger fw-bold">$${post.price}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-info" onclick="viewComments('${post.id}')" title="Comments">
                    <i class="bi bi-chat-dots"></i>
                </button>
            </td>
            <td>
                ${!post.isDeleted ? `
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editPost('${post.id}')" title="Sửa">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deletePost('${post.id}')" title="Xóa">
                        <i class="bi bi-trash"></i>
                    </button>
                ` : `
                    <button class="btn btn-sm btn-outline-success" onclick="restorePost('${post.id}')" title="Khôi phục">
                        <i class="bi bi-arrow-counterclockwise"></i>
                    </button>
                `}
            </td>
        </tr>
    `}).join('');
}

// Thêm post mới
async function addPost() {
    const title = document.getElementById('postTitle').value;
    const price = parseFloat(document.getElementById('postPrice').value);
    const description = document.getElementById('postDescription').value;
    const category = document.getElementById('postCategory').value;
    const image = document.getElementById('postImage').value;
    
    if (!title || !price || !description || !category || !image) {
        alert('Vui lòng điền đầy đủ thông tin!');
        return;
    }
    
    const newId = String(getMaxId(allPosts) + 1);//3. Lưu id dưới dạng chuỗi
    
    const newPost = {
        id: newId,
        title,
        price,
        description,
        category,
        image,
        isDeleted: false
    };
    
    try {
        const response = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newPost)
        });
        
        if (response.ok) {
            await loadPosts();
            document.getElementById('postForm').reset();
            bootstrap.Modal.getInstance(document.getElementById('postModal')).hide();
            alert('Thêm sản phẩm thành công!');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        alert('Không thể thêm sản phẩm!');
    }
}

// Xóa mềm post
async function deletePost(id) {
    if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
    
    try {
        const response = await fetch(`${API_URL}/posts/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isDeleted: true })
        });
        
        if (response.ok) {
            await loadPosts();
            alert('Đã xóa sản phẩm!');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        alert('Không thể xóa sản phẩm!');
    }
}

// Khôi phục post
async function restorePost(id) {
    try {
        const response = await fetch(`${API_URL}/posts/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isDeleted: false })
        });
        
        if (response.ok) {
            await loadPosts();
            alert('Đã khôi phục sản phẩm!');
        }
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

// Sửa post
async function editPost(id) {
    const post = allPosts.find(p => p.id === id);
    const newPrice = prompt('Nhập giá mới:', post.price);
    
    if (newPrice && !isNaN(newPrice)) {
        try {
            const response = await fetch(`${API_URL}/posts/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ price: parseFloat(newPrice) })
            });
            
            if (response.ok) {
                await loadPosts();
                alert('Cập nhật thành công!');
            }
        } catch (error) {
            console.error('Lỗi:', error);
        }
    }
}

// === CRUD COMMENTS ===

// Load comments cho post
async function viewComments(postId) {
    selectedPostId = postId;
    const post = allPosts.find(p => p.id === postId);
    
    document.getElementById('commentPostTitle').textContent = post.title;
    
    try {
        const response = await fetch(`${API_URL}/comments?postId=${postId}`);
        allComments = await response.json();
        displayComments();
        
        new bootstrap.Modal(document.getElementById('commentModal')).show();
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

// Hiển thị comments
function displayComments() {
    const container = document.getElementById('commentsContainer');
    const comments = allComments.filter(c => c.postId === selectedPostId);
    
    if (comments.length === 0) {
        container.innerHTML = '<p class="text-muted">Chưa có comment nào.</p>';
        return;
    }
    
    container.innerHTML = comments.map(comment => {
        const deletedClass = comment.isDeleted ? 'text-decoration-line-through text-muted' : '';
        return `
        <div class="card mb-2 ${deletedClass}">
            <div class="card-body py-2">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>${comment.author}</strong>
                        <p class="mb-0">${comment.content}</p>
                    </div>
                    <div>
                        ${!comment.isDeleted ? `
                            <button class="btn btn-sm btn-outline-primary me-1" onclick="editComment('${comment.id}')">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="deleteComment('${comment.id}')">
                                <i class="bi bi-trash"></i>
                            </button>
                        ` : `
                            <button class="btn btn-sm btn-outline-success" onclick="restoreComment('${comment.id}')">
                                <i class="bi bi-arrow-counterclockwise"></i>
                            </button>
                        `}
                    </div>
                </div>
            </div>
        </div>
    `}).join('');
}

//---------CRUD COMMENTS ---------//
// Thêm comment
async function addComment() {
    const author = document.getElementById('commentAuthor').value;
    const content = document.getElementById('commentContent').value;
    
    if (!author || !content) {
        alert('Vui lòng điền đầy đủ thông tin!');
        return;
    }
    
    // Load TẤT CẢ comments để tính maxId chính xác
    try {
        const allCommentsResponse = await fetch(`${API_URL}/comments`);
        const allCommentsInDB = await allCommentsResponse.json();
        const newId = String(getMaxId(allCommentsInDB) + 1);
        
        const newComment = {
            id: newId,
            postId: selectedPostId,
            author,
            content,
            isDeleted: false
        };
        
        const response = await fetch(`${API_URL}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newComment)
        });
        
        if (response.ok) {
            // Load lại comments của post hiện tại
            const updatedResponse = await fetch(`${API_URL}/comments?postId=${selectedPostId}`);
            allComments = await updatedResponse.json();
            displayComments();
            document.getElementById('commentAuthor').value = '';
            document.getElementById('commentContent').value = '';
        }
    } catch (error) {
        console.error('Lỗi:', error);
        alert('Không thể thêm comment!');
    }
}

// Sửa comment
async function editComment(id) {
    const comment = allComments.find(c => c.id === id);
    const newContent = prompt('Nhập nội dung mới:', comment.content);
    
    if (newContent) {
        try {
            const response = await fetch(`${API_URL}/comments/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newContent })
            });
            
            if (response.ok) {
                // Load lại comments từ server để đảm bảo đồng bộ
                const updatedResponse = await fetch(`${API_URL}/comments?postId=${selectedPostId}`);
                allComments = await updatedResponse.json();
                displayComments();
                alert('Cập nhật comment thành công!');
            }
        } catch (error) {
            console.error('Lỗi:', error);
            alert('Không thể cập nhật comment!');
        }
    }
}

// Xóa mềm comment
async function deleteComment(id) {
    if (!confirm('Xóa comment này?')) return;
    
    try {
        const response = await fetch(`${API_URL}/comments/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isDeleted: true })
        });
        
        if (response.ok) {
            const index = allComments.findIndex(c => c.id === id);
            allComments[index].isDeleted = true;
            displayComments();
        }
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

// Khôi phục comment
async function restoreComment(id) {
    try {
        const response = await fetch(`${API_URL}/comments/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isDeleted: false })
        });
        
        if (response.ok) {
            const index = allComments.findIndex(c => c.id === id);
            allComments[index].isDeleted = false;
            displayComments();
        }
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

// === TÌM KIẾM VÀ SẮP XẾP ===

function setupSearch() {
    const searchBox = document.getElementById('searchBox');
    searchBox.addEventListener('input', function(e) {
        currentSearchTerm = e.target.value.toLowerCase().trim();
        filterAndDisplay();
    });
}

function filterPosts(searchTerm) {
    if (searchTerm === '') {
        return allPosts;
    }
    return allPosts.filter(post => 
        post.title.toLowerCase().includes(searchTerm)
    );
}

function sortPosts(sortType) {
    currentSort = sortType;
    document.querySelectorAll('.btn-group .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('button').classList.add('active');
    filterAndDisplay();
}

function filterAndDisplay() {
    let posts = filterPosts(currentSearchTerm);
    
    if (currentSort) {
        posts = [...posts];
        
        switch(currentSort) {
            case 'name-asc':
                posts.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'name-desc':
                posts.sort((a, b) => b.title.localeCompare(a.title));
                break;
            case 'price-asc':
                posts.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                posts.sort((a, b) => b.price - a.price);
                break;
        }
    }
    
    displayPosts(posts);
}

// Load khi trang được tải
loadPosts();
