import config from "./config.js"

let productIdListToAddCart = JSON.parse(localStorage.getItem('productIdListToAddCart')) || []

document.addEventListener('click', event => {
    if (event.target.matches('.item_counter_button')) {
        let itemCounterContainer = event.target.parentElement
        let action = event.target.dataset.action
        let productId = event.target.dataset.productId;
        updatingQuantityValueCard(itemCounterContainer, action, productId)
    } else if (event.target.matches('#item_counter_button_delete')) {
        removeProductFromProductStorageForCart(event.target.dataset.productId)
    }
})

function addingProductToCart(productId) {
    if (!productIdListToAddCart.includes(productId)) {
        productIdListToAddCart.push(productId)
    }
    localStorage.setItem('productIdListToAddCart', JSON.stringify(productIdListToAddCart))
    const shoppingCartIcon = document.querySelector('.menu_item_container .menu_cart i')
    shoppingCartIcon.className = 'fa-solid fa-cart-shopping color_notification'
}

function removeProductFromCart(productId) {
    if (localStorage.getItem('productIdMapQuantity') && JSON.parse(localStorage.getItem('productIdMapQuantity'))) {
        let auxMap = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')))
        if (auxMap.get(parseInt(productId))) {
            let existingProcuctIdMapQuantity = auxMap;
            existingProcuctIdMapQuantity.delete(parseInt(productId))
            localStorage.setItem('productIdMapQuantity', JSON.stringify(Array.from(existingProcuctIdMapQuantity)))
            existingProcuctIdMapQuantity = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')))
            if (existingProcuctIdMapQuantity.size == 0) {
                localStorage.removeItem('productIdMapQuantity')
            }
        }
    }
    const index = productIdListToAddCart.indexOf(productId);
    if (index > -1) {
        productIdListToAddCart.splice(index, 1);
        localStorage.setItem('productIdListToAddCart', JSON.stringify(productIdListToAddCart))
    }
    if (productIdListToAddCart.length === 0) {
        localStorage.removeItem('productIdListToAddCart')
        const shoppingCartIcon = document.querySelector('.menu_item_container .menu_cart i')
        shoppingCartIcon.className = 'fa-solid fa-cart-shopping'
    }
}

async function getProductsForCart() {
    if (localStorage.getItem('productIdListToAddCart') && JSON.parse(localStorage.getItem('productIdListToAddCart')).length > 0) {
        const productIdList = JSON.parse(localStorage.getItem('productIdListToAddCart'))
        const response = await fetch(config.apiUrl + '/products/get_products_to_cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productIdList })
        })
        const data = await response.json()
        if (data.isSuccess) {
            printProductsInCart(data.data)
        }
    } else {
        let innerHTML = 'There are no products in the cart'
        let cardShoppingCartContainer = document.querySelector('.cards_shopping_cart_section')
        cardShoppingCartContainer.innerHTML = innerHTML
    }
}

function printProductsInCart(products) {
    let innerHTML = ''
    let cardShoppingCartContainer = document.querySelector('.cards_shopping_cart_section')
    if (cardShoppingCartContainer && products) {
        innerHTML = products.length === 0 ? 'There are no products in the cart' : ''
        for (const product of products) {
            let auxQuantity = checkingQuantityValueCardInMapStorage(product.product_id)
            innerHTML += `
            <div class="card_shopping_cart_container">
                <div class="card_shopping_cart_item card_shopping_cart_item_img">
                    <img src="${config.apiUrl}${product.image}" alt="${product.name}">
                </div>
                <div class="card_shopping_cart_item card_shopping_cart_item_body">
                    <p>${product.name}</p>
                    <p>${product.price}${config.currencyMap.get(product.currency)}</p>
                </div>
                <div class="card_shopping_cart_item card_shopping_cart_item_counter">
                    <div class="item_counter_container">
                        <div class="item_counter_button" data-product-id="${product.product_id}" data-action="decrease-quantity" id="item_counter_button_minus">-</div>
                        <div class="item_counter_value" id="item_counter_value">${auxQuantity}</div>
                        <div class="item_counter_button" data-product-id="${product.product_id}" data-action="increase-quantity" id="item_counter_button_plus">+</div>
                        <div class="item_counter_button_delete" data-product-id="${product.product_id}" id="item_counter_button_delete">Delete</div>
                    </div>
                </div>
            </div>
            `
        }
        cardShoppingCartContainer.innerHTML = innerHTML
    }
}

function checkingQuantityValueCardInMapStorage(productId) {
    let auxQuantity = 1
    if (localStorage.getItem('productIdMapQuantity') && JSON.parse(localStorage.getItem('productIdMapQuantity'))) {
        let auxMap = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')))
        if (auxMap.get(parseInt(productId))) {
            auxQuantity = auxMap.get(parseInt(productId))
        } else {
            let existingProcuctIdMapQuantity = auxMap
            existingProcuctIdMapQuantity.set(productId, 1)
            localStorage.setItem('productIdMapQuantity', JSON.stringify(Array.from(existingProcuctIdMapQuantity)))
        }
    } else {
        let productIdMapQuantity = new Map()
        productIdMapQuantity.set(productId, 1)
        localStorage.setItem('productIdMapQuantity', JSON.stringify(Array.from(productIdMapQuantity)))
    }
    return auxQuantity
}

function updatingQuantityValueCard(element, action, productId) {
    let itemCounterValueElement = null;
    for (const child of element.children) {
        if (child.id === 'item_counter_value') {
            itemCounterValueElement = child;
        }
    }
    if (itemCounterValueElement) {
        let currentValue = parseInt(itemCounterValueElement.textContent);console.log('currentValue: ' + currentValue)
        if (action === 'increase-quantity') {
            currentValue++;
        } else if (action === 'decrease-quantity' && currentValue > 1) {
            currentValue--;
        }console.log('currentValue2: ' + currentValue)
        updatingQuantityValueInMapStorage(productId, currentValue);
        itemCounterValueElement.textContent = currentValue;
    }
}

function updatingQuantityValueInMapStorage(productId, newValue) {
    if (localStorage.getItem('productIdMapQuantity') && JSON.parse(localStorage.getItem('productIdMapQuantity'))) {
        let auxMap = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')));
        if (auxMap.get(parseInt(productId))) {
            let existingProcuctIdMapQuantity = auxMap
            existingProcuctIdMapQuantity.delete(parseInt(productId))
            localStorage.setItem('productIdMapQuantity', JSON.stringify(Array.from(existingProcuctIdMapQuantity)))
            let newExistingProcuctIdMapQuantity = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')))
            newExistingProcuctIdMapQuantity.set(parseInt(productId), newValue)
            localStorage.setItem('productIdMapQuantity', JSON.stringify(Array.from(newExistingProcuctIdMapQuantity)))
        }
    }
}

function removeProductFromProductStorageForCart(productId) {
    if (productIdListToAddCart.indexOf(productId) != -1) {
        removeProductFromCart(productId)
    }
    getProductsForCart()
}

export default { addingProductToCart, removeProductFromCart, getProductsForCart }