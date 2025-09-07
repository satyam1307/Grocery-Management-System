// ===============================
// Manage Products JS (full file)
// ===============================

var productModal = $("#productModal");

// 👉 Make sure these URLs exist somewhere before this script runs:
window.productListApiUrl   = window.productListApiUrl   || "http://127.0.0.1:5000/getProducts";
window.uomListApiUrl       = window.uomListApiUrl       || "http://127.0.0.1:5000/getUOM";
window.productSaveApiUrl   = window.productSaveApiUrl   || "http://127.0.0.1:5000/insertProduct";
window.productDeleteApiUrl = window.productDeleteApiUrl || "http://127.0.0.1:5000/deleteProduct";

// Load all products into table
function loadProducts() {
  $.get(productListApiUrl, function (response) {
    var rows = '';
    (response || []).forEach(function (product) {
      rows += `
        <tr data-id="${product.product_id}"
            data-name="${product.name}"
            data-unit="${product.uom_id}"
            data-price="${product.price_per_unit}">
          <td>${product.name}</td>
          <td>${product.uom_name}</td>
          <td>${product.price_per_unit}</td>
          <td>
            <button class="btn btn-xs btn-danger delete-product">Delete</button>
          </td>
        </tr>`;
    });
    $("table tbody").html(rows);
  });
}

$(function () { loadProducts(); });

// Save Product
$("#saveProduct").on("click", function () {
  var data = $("#productForm").serializeArray();
  var payload = { product_name: null, uom_id: null, price_per_unit: null };

  data.forEach(function (el) {
    if (el.name === "name")  payload.product_name   = el.value;
    if (el.name === "uoms")  payload.uom_id         = el.value;
    if (el.name === "price") payload.price_per_unit = el.value;
  });

  $.ajax({
    url: productSaveApiUrl,
    method: "POST",
    contentType: "application/json",
    data: JSON.stringify(payload),         // ✅ send JSON (no nested {data:...})
    success: function () {
      alert("✅ Product saved");
      productModal.modal('hide');
      loadProducts();
    },
    error: function (err) {
      console.error("Save error:", err.responseText || err);
      alert("❌ Failed to save product.");
    }
  });
});

// Delete Product (kept! and fixed)
$(document).on("click", ".delete-product", function () {
  var tr = $(this).closest("tr");
  var id = tr.data("id");
  var name = tr.data("name");

  if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

  $.ajax({
    url: productDeleteApiUrl,
    type: "POST",
    contentType: "application/json",
    data: JSON.stringify({ product_id: id }),  // ✅ send JSON
    success: function () {
      tr.remove();
      alert("🗑️ Deleted successfully!");
    },
    error: function (err) {
      const msg = (err.responseJSON && err.responseJSON.error) || "Delete failed.";
      alert("❌ " + msg);
      console.error("Delete failed:", err.responseText || err);
    }
  });
});

// Modal plumbing
productModal.on("hide.bs.modal", function () {
  $("#id").val("0");
  $("#name, #unit, #price").val("");
  productModal.find(".modal-title").text("Add New Product");
});

productModal.on("show.bs.modal", function () {
  $.get(uomListApiUrl, function (response) {
    var opts = '<option value="">--Select--</option>';
    (response || []).forEach(function (uom) {
      opts += `<option value="${uom.uom_id}">${uom.uom_name}</option>`;
    });
    $("#uoms").html(opts);
  });
});
