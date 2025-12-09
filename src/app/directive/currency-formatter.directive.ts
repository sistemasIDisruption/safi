import { Directive, ElementRef, HostListener, Input, forwardRef } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Directive({
  selector: '[appCurrencyFormatter]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CurrencyFormatterDirective),
      multi: true
    }
  ]
})
export class CurrencyFormatterDirective implements ControlValueAccessor {
  @Input() currencyCode: string = 'USD';
  @Input() locale: string = 'en-US';

  private onChange!: (value: any) => void;
  private onTouched!: () => void;

  constructor(private el: ElementRef, private currencyPipe: CurrencyPipe) {}

  @HostListener('blur', ['$event.target.value'])
  onBlur(value: string) {
    this.formatValue(value);
  }

  @HostListener('focus', ['$event.target.value'])
  onFocus(value: string) {
    this.el.nativeElement.value = this.parseValue(value);
  }

  private formatValue(value: string) {
    const numericValue = parseFloat(this.parseValue(value));
    const formattedValue = this.currencyPipe.transform(numericValue, this.currencyCode, 'symbol', '1.2-2', this.locale);

    // Si el valor numérico es 0, asegúrate de que se muestre 0.00
    this.el.nativeElement.value = formattedValue || (numericValue === 0 ? this.currencyPipe.transform(0, this.currencyCode, 'symbol', '1.2-2', this.locale) : '');

    if (this.onChange) {
      this.onChange(numericValue);
    }
  }

  private parseValue(value: any): string {
    return value ? value.toString().replace(/[^0-9.-]+/g, '') : '';
  }

  writeValue(value: any): void {
    if (value !== undefined && value !== null) {
      this.formatValue(value.toString());
    } else {
      this.el.nativeElement.value = '';
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
}
