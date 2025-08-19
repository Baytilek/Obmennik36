<script>
  const SETTINGS = { payeerWallet: 'P1133571456', fee: 0.05 };

  function genId(){
    const t = Date.now().toString(36);
    const r = Math.random().toString(36).slice(2,7);
    return ('ORD-' + t + '-' + r).toUpperCase();
  }

  function formDataToObj(form){
    const fd = new FormData(form);
    return Object.fromEntries(fd.entries());
  }

  function validateCardOrPhone(value, bank){
    const digits = value.replace(/\D/g, '');
    if(bank === 'СПБ/СБП (по номеру телефона)'){
      if(digits.length < 10 || digits.length > 15){
        return 'Номер телефона для СПБ должен содержать от 10 до 15 цифр.';
      }
    } else {
      if(digits.length !== 16){
        return 'Номер карты должен содержать ровно 16 цифр.';
      }
    }
    return '';
  }

  function submitForm(e){
    e.preventDefault();
    const err = document.getElementById('errorBox');
    err.textContent='';

    const form = document.getElementById('orderForm');
    const data = formDataToObj(form);

    const validationMsg = validateCardOrPhone(data.cardOrPhone, data.bank);
    if(validationMsg){
      err.textContent = validationMsg;
      return;
    }

    const orderId = genId();
    const baseAmount = Number(data.amount);
    const totalAmount = Math.ceil(baseAmount * (1 + SETTINGS.fee)); // округляем до целого

    const payload = { 
      orderId, 
      createdAt: new Date().toISOString(), 
      payeer: SETTINGS.payeerWallet, 
      baseAmount, 
      totalAmount, 
      ...data 
    };

    const details = 
`Номер заявки: ${orderId}
Сумма без комиссии: ${baseAmount} ₽
Комиссия (5%): ${totalAmount - baseAmount} ₽
К оплате: ${totalAmount} ₽
Банк/способ: ${payload.bank}
Карта/Телефон: ${payload.cardOrPhone}
ФИО: ${payload.fio}
Контакт: ${payload.contact}`;

    document.getElementById('ticket').textContent = details;
    document.getElementById('screen-form').classList.add('hidden');
    document.getElementById('screen-wait').classList.remove('hidden');
    window.scrollTo({top:0, behavior:'smooth'});

    const list = JSON.parse(localStorage.getItem('orders')||'[]');
    list.push(payload);
    localStorage.setItem('orders', JSON.stringify(list));
  }

  function backHome(){
    document.getElementById('screen-wait').classList.add('hidden');
    document.getElementById('screen-form').classList.remove('hidden');
    document.getElementById('orderForm').reset();
  }

  // маска ввода карты
  const cardInput = document.getElementById('cardOrPhone');
  cardInput.addEventListener('input', e => {
    let digits = e.target.value.replace(/\D/g,'');
    if(document.getElementById('bank').value !== 'СПБ/СБП (по номеру телефона)'){
      digits = digits.slice(0,16);
      e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
    }
  });

  // гарантированно показываем форму при загрузке
  window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('screen-form').classList.remove('hidden');
    document.getElementById('screen-wait').classList.add('hidden');
  });
</script>
