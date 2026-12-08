let productIdListToAddCart = JSON.parse(localStorage.getItem('productIdListToAddCart')) || []

function addingProductToCart(productId) {
    if (!productIdListToAddCart.includes(productId)) {
        productIdListToAddCart.push(productId)
    }
    localStorage.setItem('productIdListToAddCart', JSON.stringify(productIdListToAddCart))
    const shoppingCartIcon = document.querySelector('.menu_item_container .menu_cart i')
    shoppingCartIcon.className = 'fa-solid fa-cart-shopping color_notification'
}

function removeProductFromCart(productId) {
    const index = productIdListToAddCart.indexOf(productId)
    if (index > -1) {
        productIdListToAddCart.splice(index, 1)
    }
    if (productIdListToAddCart.length === 0) {
        localStorage.removeItem('productIdListToAddCart')
        const shoppingCartIcon = document.querySelector('.menu_item_container .menu_cart i')
        shoppingCartIcon.className = 'fa-solid fa-cart-shopping'
    }
}

export default { addingProductToCart, removeProductFromCart }