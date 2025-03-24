import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'cortar',
})
export class CortarTextoPipe implements PipeTransform {
  transform(value: string): string {
    if (!value.trim()) return ''; // Ensure empty or whitespace-only strings return ''

    const words = value.split(' ');
    return words.length > 1 ? words[words.length - 1] : value;
  }
}
