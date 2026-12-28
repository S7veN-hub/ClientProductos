import config from "./config.js"
import main_script from "./scripts.js"

let productIdListToAddCart = JSON.parse(localStorage.getItem('productIdListToAddCart')) || []

document.addEventListener('click', event => {
    if (event.target.matches('.item_counter_button a')) {
        let itemCounterContainer = event.target.parentElement.parentElement
        let action = event.target.dataset.action
        let productId = event.target.dataset.productId
        let price = event.target.dataset.productPrice
        updatingQuantityValueCard(itemCounterContainer, action, productId, price)
    } else if (event.target.matches('#item_counter_button_delete a')) {
        removeProductFromProductStorageForCart(event.target.dataset.productId)
    } else if (event.target.matches('.button_pay_container a')) {
        alert('A checkout comes in the next update, be patient ;=D')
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
            let existingProcuctIdMapQuantity = auxMap
            existingProcuctIdMapQuantity.delete(parseInt(productId))
            localStorage.setItem('productIdMapQuantity', JSON.stringify(Array.from(existingProcuctIdMapQuantity)))
            existingProcuctIdMapQuantity = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')))
            if (existingProcuctIdMapQuantity.size == 0) {
                localStorage.removeItem('productIdMapQuantity')
            }
        }
    }
    const index = productIdListToAddCart.indexOf(productId)
    if (index > -1) {
        productIdListToAddCart.splice(index, 1)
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
        let innerHTML = 'There are no products in the cart.'
        let cardShoppingCartContainer = document.querySelector('.cards_shopping_cart_section')
        cardShoppingCartContainer.innerHTML = innerHTML
        let totalResultContainer = document.querySelector('.total_result_container')
        innerHTML = ''
        totalResultContainer.innerHTML = innerHTML
    }
}

async function printProductsInCart(products) {
    let innerHTML = ''
    let cardShoppingCartContainer = document.querySelector('.cards_shopping_cart_section')
    let totalResultContainer = document.querySelector('.total_result_container')
    let currency = ''
    if (cardShoppingCartContainer && products) {
        innerHTML = products.length === 0 ? 'There are no products in the cart.' : ''
        for (const product of products) {
            let auxQuantity = checkingQuantityValueCardInMapStorage(product.product_id)
            innerHTML += `
            <div class="card_shopping_cart_container">
                <div class="card_shopping_cart_item card_shopping_cart_item_img">
                    <img src="${config.apiUrl}${product.image}" alt="${product.name}">
                </div>
                <div class="card_shopping_cart_item card_shopping_cart_item_body">
                    <p>${product.name}</p>
                    <p><span class="value">${product.price}</span><span class="currency">${config.currencyMap.get(product.currency)}</span></p>
                </div>
                <div class="card_shopping_cart_item card_shopping_cart_item_counter">
                    <div class="item_counter_container">
                        <div class="item_counter_button" id="item_counter_button_minus"><a href="javascript:void(0)" data-product-id="${product.product_id}" data-product-price="${product.price}" data-action="decrease-quantity">-</a></div>
                        <div class="item_counter_value" id="item_counter_value">${auxQuantity}</div>
                        <div class="item_counter_button" id="item_counter_button_plus"><a href="javascript:void(0)" data-product-id="${product.product_id}" data-product-price="${product.price}" data-action="increase-quantity">+</a></div>
                        <div class="item_counter_button_delete" id="item_counter_button_delete"><a href="javascript:void(0)" data-product-id="${product.product_id}">Delete</a></div>
                    </div>
                </div>
            </div>
            `
            if (currency == '') currency = config.currencyMap.get(product.currency)
        }
        cardShoppingCartContainer.innerHTML = innerHTML
    }
    if (totalResultContainer && products && products.length > 0) {
        const userData = await main_script.checkUserLoginIcon()
        let totalPrice = calculatingTotalPrice(products)
        if (userData.isSuccess === true) {
            innerHTML = `
                <h1>Total:</h1>
                <p class="total_value_container"><span class="value">${totalPrice}</span><span class="currency">${currency}</span></p>
                <div class="button_pay_container"><a href="javascript:void(0)">Pay</a></div>
            `
            totalResultContainer.innerHTML = innerHTML
        } else if (userData.isSuccess === false) {
            innerHTML = `
                <h1>Total:</h1>
                <p class="total_value_container"><span class="value">${totalPrice}</span><span class="currency">${currency}</span></p>
                <div class="button_pay_container_disabled"><a href="javascript:void(0)">Pay</a></div>
                <p>To pay, please, log in.<p>
            `
            totalResultContainer.innerHTML = innerHTML
        } else {
            innerHTML = ''
            totalResultContainer.innerHTML = innerHTML
        }
    } else {
        innerHTML = ''
        totalResultContainer.innerHTML = innerHTML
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

function updatingQuantityValueCard(element, action, productId, price) {
    let itemCounterValueElement = null
    for (const child of element.children) {
        if (child.id === 'item_counter_value') {
            itemCounterValueElement = child
        }
    }
    if (itemCounterValueElement) {
        let currentValue = parseInt(itemCounterValueElement.textContent)
        let totalPriceValueContainer = document.querySelector('.total_result_container .total_value_container .value')
        let totalPriceValue = totalPriceValueContainer.textContent || 0
        totalPriceValue = parseFloat(totalPriceValue)
        if (action === 'increase-quantity') {
            currentValue++
            totalPriceValue += parseFloat(price)
        } else if (action === 'decrease-quantity' && currentValue > 1) {
            currentValue--
            totalPriceValue -= parseFloat(price)
        }
        updatingQuantityValueInMapStorage(productId, currentValue)
        itemCounterValueElement.textContent = currentValue
        totalPriceValueContainer.textContent = totalPriceValue.toFixed(2)
    }
}

function updatingQuantityValueInMapStorage(productId, newValue) {
    if (localStorage.getItem('productIdMapQuantity') && JSON.parse(localStorage.getItem('productIdMapQuantity'))) {
        let auxMap = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')))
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

function calculatingTotalPrice(productList) {
    let totalPrice = 0
    if (Array.isArray(productList)) {
        let productIdMapQuantity = new Map(JSON.parse(localStorage.getItem('productIdMapQuantity')))
        for (const product of productList) {
            let auxPrice = 0
            let auxQuantity = 0
            if (productIdMapQuantity.get(product.product_id)) {
                auxPrice = product.price
                auxQuantity = productIdMapQuantity.get(product.product_id)
                totalPrice += parseFloat(auxPrice) * parseInt(auxQuantity)
            }
        }
    }
    return totalPrice.toFixed(2)
}

export default { addingProductToCart, removeProductFromCart, getProductsForCart }