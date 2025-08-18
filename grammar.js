/**
 * @file SCSS grammar for tree-sitter
 * @author Amaan Qureshi <amaanq12@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const CSS = require('tree-sitter-css/grammar');

module.exports = grammar(CSS, {
  name: 'scss',
  
  conflicts: $ => [
    [
      $._concatenated_identifier, $._concatenated_plain_value
    ]
  ],

  externals: ($, original) => original.concat([
    $._concat,
  ]),

  rules: {
    _top_level_item: ($, original) => choice(
      original,
      // $.postcss_statement,
      
      $.use_statement,
      $.forward_statement,
      
      $.mixin_statement,
      $.content_statement,
      $.include_statement,
      $.function_statement,
      $.return_statement,
      $.extend_statement,
      $.error_statement,
      $.warn_statement,
      $.debug_statement,
      $.at_root_statement,
      $.if_statement,
      $.each_statement,
      $.for_statement,
      $.while_statement,
    ),

    _block_item: ($, original) => choice(
      $.declaration,
      $.rule_set,
      $.import_statement,
      $.media_statement,
      $.charset_statement,
      $.namespace_statement,
      $.keyframes_statement,
      $.supports_statement,
      // $.postcss_statement,
      $.at_rule,

      $.mixin_statement,
      $.content_statement,
      $.include_statement,
      $.function_statement,
      $.return_statement,
      $.extend_statement,
      $.error_statement,
      $.warn_statement,
      $.debug_statement,
      $.at_root_statement,
      $.if_statement,
      $.each_statement,
      $.for_statement,
      $.while_statement,
      
      $._bare_semicolon,
    ),

    // Selectors

    _selector: ($, original) => choice(
      original,
      alias($._concatenated_identifier, $.tag_name),
      $.placeholder_selector,
    ),

    nesting_selector: $ => prec(1, seq(
      optional($._selector),
      '&',
      optional(alias(choice($.identifier, $._concatenated_identifier), $.class_name)),
    )),

    class_selector: $ => prec(1, seq(
      optional($._selector),
      '.',
      alias(choice($.identifier, $._concatenated_identifier), $.class_name),
    )),

    pseudo_class_selector: $ => seq(
      optional($._selector),
      alias($._pseudo_class_selector_colon, ':'),
      alias(choice($.identifier, $._concatenated_identifier), $.class_name),
      optional(alias($.pseudo_class_arguments, $.arguments)),

      // choice(
      //   // Either a specific pseudo-class that can only accept a selector…
      //   seq(
      //     alias(
      //       choice('has', 'not', 'is', 'where', 'host', 'host-context'),
      //       $.class_name,
      //     ),
      //     alias($.pseudo_class_with_selector_arguments, $.arguments),
      //   ),
      //
      //   // …or an `nth-child` or `nth-last-child` selector (which can
      //   // optionally accept a selector)…
      //   $._nth_child_pseudo_class_selector,
      //
      //   // …or any other pseudo-class (for which we'll allow a more diverse set
      //   // of arguments).
      //   seq(
      //     alias($._concatenated_identifier, $.class_name),
      //     optional(alias($.pseudo_class_arguments, $.arguments)),
      //   ),
      //
      //   // …or a standalone `host` pseudo-class (as `:host` doesn't require arguments).
      //   alias('host', $.class_name),
      // ),
    ),

    pseudo_element_selector: $ => seq(
      optional($._selector),
      '::',
      alias(choice($.identifier, $._concatenated_identifier), $.tag_name),
      optional(alias($.pseudo_element_arguments, $.arguments)),
    ),

    id_selector: $ => seq(
      optional($._selector),
      '#',
      alias(choice($.identifier, $._concatenated_identifier), $.id_name),
    ),

    attribute_selector: $ => seq(
      optional($._selector),
      token(prec(1, '[')),
      alias(choice($.identifier, $._concatenated_identifier, $.namespace_selector), $.attribute_name),
      optional(seq(
        choice('=', '~=', '^=', '|=', '*=', '$='),
        $._value,
      )),
      ']',
    ),

    child_selector: $ => prec.left(seq(
      optional($._selector),
      '>',
      optional($._selector),
    )),

    sibling_selector: $ => prec.left(seq(
      optional($._selector),
      '~',
      optional($._selector),
    )),

    adjacent_sibling_selector: $ => prec.left(seq(
      optional($._selector),
      '+',
      optional($._selector),
    )),

    placeholder_selector: $ => seq('%', $.identifier),

    _simple_selector: $ => choice(
      alias($.identifier, $.tag_name),
      alias($._simple_class_selector, $.class_selector),
      alias($._simple_id_selector, $.id_selector),
      $.placeholder_selector,
    ),

    _simple_class_selector: $ => seq('.', $.class_name),

    _simple_id_selector: $ => seq('#', $.class_name),

    // Declarations

    declaration: $ => seq(
      alias(
        choice($.identifier, $.variable, $._concatenated_identifier),
        $.property_name,
      ),
      ':',
      $._value,
      repeat(seq(optional(','), $._value)),
      optional($.important),
      ';',
    ),

    default: _ => '!default',

    global: _ => '!global',

    // Media queries

    _query: ($, original) => choice(
      original,
      prec(-1, $.interpolation),
    ),

    // Statements

    import_statement: $ => seq(
      '@import',
      choice(
        prec(-1, sep1(',', $._value)),
        seq($._value, sep(',', $._query)),
      ),
      ';',
    ),

    keyframes_statement: $ => seq(
      choice(
        '@keyframes',
        alias(/@[-a-z]+keyframes/, $.at_keyword),
      ),
      alias(choice($.identifier, $._concatenated_identifier), $.keyframes_name),
      $.keyframe_block_list,
    ),

    keyframe_block: $ => choice(
      seq(
        choice($.from, $.to, $.integer_value),
        $.block,
      ),
      $.at_rule,
    ),

    use_statement: $ => seq(
      '@use',
      $._value,
      optional($.as_clause),
      optional($.with_clause),
      ';',
    ),

    as_clause: $ => seq('as', choice('*', $.identifier, $.plain_value)),

    with_clause: $ => seq('with', $.with_parameters),

    with_parameters: $ => seq(
      '(',
      sep1(
        ',',
        seq(
          $.variable,
          ':',
          $._value,
          optional($.default),
        ),
      ),
      optional(','),
      ')',
    ),

    visibility_clause: $ => seq(choice('hide', 'show'), $.visibility_parameters),

    visibility_parameters: $ => sep1(',', choice($.identifier, $.variable)),

    forward_statement: $ => seq(
      '@forward',
      $._value,
      optional($.as_clause),
      optional($.visibility_clause),
      optional($.with_clause),
      ';',
    ),

    mixin_statement: $ => seq(
      '@mixin',
      field('name', $.identifier),
      optional($.parameters),
      $.block,
    ),

    content_statement: $ => seq(
      '@content',
      optional($.parameters),
      ';',
    ),

    include_statement: $ => prec.left(seq(
      '@include',
      $.identifier,
      optional(alias($._include_arguments, $.arguments)),
      optional(seq('using', $.parameters)),
      optional(choice($.block, ';')),
    )),

    _include_arguments: $ => seq(
      '(',
      sep1(',', alias($._include_argument, $.argument)),
      optional(','),
      ')',
    ),

    _include_argument: $ => seq(
      optional(seq(field('name', $.variable), ':')),
      field('value', $._value),
      optional('...'),
    ),

    function_statement: $ => seq(
      '@function',
      field('name', $.identifier),
      optional($.parameters),
      $.block,
    ),

    parameters: $ => seq(
      '(',
      sep1(',', $.parameter),
      optional(','),
      ')',
    ),

    parameter: $ => choice(
      seq(
        $.variable,
        optional('...'),
        optional(seq(
          ':',
          field('default', $._value),
        )),
      ),
      '...',
    ),

    return_statement: $ => seq('@return', $._value, ';'),

    extend_statement: $ => seq(
      '@extend',
      $._simple_selector,
      ';',
    ),

    error_statement: $ => seq('@error', $._value, ';'),

    warn_statement: $ => seq('@warn', $._value, ';'),

    debug_statement: $ => seq('@debug', $._value, ';'),

    at_root_statement: $ => seq('@at-root', $._value, $.block),

    if_statement: $ => seq(
      '@if',
      field('condition', $._value),
      $.block,
      repeat($.else_if_clause),
      optional($.else_clause),
    ),

    else_if_clause: $ => seq(
      '@else',
      'if',
      field('condition', $._value),
      $.block,
    ),

    else_clause: $ => seq('@else', $.block),

    each_statement: $ => seq(
      '@each',
      optional(seq(field('key', $.variable), ',')),
      field('value', $.variable),
      'in',
      $._value,
      $.block,
    ),

    for_statement: $ => seq(
      '@for',
      $.variable,
      'from',
      field('from', $._value),
      choice(
        seq('through', field('through', $._value)),
        seq('to', field('to', $._value)),
      ),
      $.block,
    ),

    while_statement: $ => seq('@while', $._value, $.block),
    
    _bare_semicolon: $ => prec.left(-5, ';'),

    // Property Values

    _value: ($, original) => prec(-1, choice(
      $._values_without_bare_lists,
      $._bare_list_with_spaces,
      $._bare_list_with_commas,
    )),

    // Values, excluding bare lists
    _values_without_bare_lists: ($, original) => prec(-1, choice(
      alias($.identifier, $.plain_value),
      $.variable,
      prec(-1, alias('&', $.nesting_selector)),
      $._concatenated_plain_value,
      $.plain_value,
      $.color_value,
      $.integer_value,
      $.float_value,
      $.string_value,
      $.list_value,
      $.map_value,
      // $.grid_value, // Handled by lists
      $.binary_expression,
      $.unary_expression,
      // $.parenthesized_value, // Handled by lists
      $.call_expression,
      $.important,
      $.default,
      $.global,
    )),

    string_value: $ => choice(
      seq(
        '\'',
        repeat(choice(
          prec.right(-1, '#'),
          prec.right(2, $.interpolation),
          alias(/[^'#\n\\]+/, $.string_content),
          alias(/\\(.|\n)/, $.string_escape),
          // alias(/([^#'\n]|\\(.|\n)|\#[^{])+/, $.string_content),
          $.interpolation,
        )),
        '\'',
      ),
      seq(
        '"',
        repeat(choice(
          prec.right(-1, '#'),
          prec.right(2, $.interpolation),
          alias(/[^"#\n\\]+/, $.string_content),
          alias(/\\(.|\n)/, $.string_escape),
          // alias(/([^#"\n]|\\(.|\n)|\#[^{])+/, $.string_content),
          $.interpolation,
        )),
        '"',
      ),
    ),

    unit: _ => choice(
      token.immediate('%'),
      token.immediate(/[a-zA-Z%]+/),
    ),

    list_value: $ => choice(
      $._list_with_spaces,
      $._list_with_commas,
      $._grid_list_with_spaces,
      $._grid_list_with_commas,
      $._list_with_slashes,
    ),

    _list_with_spaces: $ => prec.left(-1, seq(
      '(',
      repeat($._values_without_bare_lists),
      ')',
    )),

    _list_with_commas: $ => prec.left(-1, seq(
      '(',
      sep1(',', $._value),
      optional(','),
      ')',
    )),

    _list_with_slashes: $ => prec.left(-1, seq(
      '(',
      sep2('/', $._value),
      ')',
    )),

    _grid_list_with_spaces: $ => prec.left(-1, seq(
      '[',
      repeat($._values_without_bare_lists),
      ']',
    )),

    _grid_list_with_commas: $ => prec.left(-1, seq(
      '[',
      sep1(',', $._value),
      optional(','),
      ']',
    )),

    _bare_list_with_spaces: $ => prec.left(-3, seq(
      $._values_without_bare_lists,
      repeat1($._values_without_bare_lists),
    )),

    _bare_list_with_commas: $ => prec.left(-2,
      sep2(',', $._values_without_bare_lists),
    ),

    map_value: $ => seq(
      '(',
      sep1(',', seq(
        field('key', $._value),
        ':',
        field('value', $._value),
      )),
      optional(','),
      ')',
    ),

    call_expression: $ => seq(
      alias(choice($.identifier, $.plain_value), $.function_name),
      $.arguments,
    ),

    binary_expression: $ => prec.left(-1, seq(
      $._value,
      choice('+', '-', '*', '/', '%', '==', '<', '>', '!=', '<=', '>=', 'and', 'or'),
      $._value,
    )),

    unary_expression: $ => prec(1, seq(
      choice('-', '+', '/', 'not'),
      $._value,
    )),

    // Interpolations

    interpolation: $ => seq(
      '#{',
      $._value,
      '}'
    ),

    _immediate_interpolation: $ => seq(
      token.immediate('#{'),
      $._value,
      '}'
    ),

    arguments: $ => seq(
      token.immediate('('),
      sep(
        choice(',', ';'),
        seq(
          optional(seq(field('name', $.variable), ':')),
          $._value,
          optional('...'),
        ),
      ),
      optional(choice(',', ';')),
      ')',
    ),

    _concatenated_identifier: $ => prec.left(-1, choice(
      seq(
        alias(choice($.identifier, '-'), $.plain_value),
        repeat1(seq(
          $._concat,
          choice(
            $.interpolation,
            alias($.identifier, $.plain_value),
            alias(token.immediate('-'), $.plain_value),
          ),
        )),
      ),
      seq(
        $.interpolation,
        repeat(seq(
          $._concat,
          choice(
            $.interpolation,
            alias($.identifier, $.plain_value),
            alias(token.immediate('-'), $.plain_value),
          ),
        )),
      ),
    )),
    
    _concatenated_plain_value: $ => prec.left(-2, choice(
      seq(
        choice($.plain_value, alias('-', $.plain_value)),
        repeat1(seq(
          $._concat,
          choice(
            $.interpolation,
            $.plain_value,
            alias(token.immediate('-'), $.plain_value),
          ),
        )),
      ),
      seq(
        $.interpolation,
        repeat(seq(
          $._concat,
          choice(
            $.interpolation,
            $.plain_value,
            alias(token.immediate('-'), $.plain_value),
          ),
        )),
      ),
    )),

    variable: _ => /([a-zA-Z_]+\.)?\$[a-zA-Z-_][a-zA-Z0-9-_]*/,

    plain_value: _ => token(seq(
      repeat(choice(
        /[-_]/,
        /\/[^\*\s,;#!{}()\[\]]/, // Slash not followed by a '*' (which would be a comment)
        '\\.', // Escaped dot
      )),
      /[a-zA-Z]/,
      choice(
        /[^/\s,:;#!{}()\[\]]/, // Not a slash, not a delimiter character (no colon)
        /\/[^\*\s,:;#!{}()\[\]]/, // Slash not followed by a '*' (which would be a comment) (no colon)
        seq(
          repeat1(choice(
            /[^/\s,;#!{}()\[\]]/, // Not a slash, not a delimiter character
            /\/[^\*\s,;#!{}()\[\]]/, // Slash not followed by a '*' (which would be a comment)
          )),
          choice(
            /[^/\s,:;#!{}()\[\]]/, // Not a slash, not a delimiter character (no colon)
            /\/[^\*\s,:;#!{}()\[\]]/, // Slash not followed by a '*' (which would be a comment) (no colon)
          ),
        ),
      ),
    )),

  },
});

/**
 * Creates a rule to optionally match one or more of the rules separated by `separator`
 *
 * @param {RuleOrLiteral} separator
 *
 * @param {RuleOrLiteral} rule
 *
 * @return {ChoiceRule}
 *
 */
function sep(separator, rule) {
  return optional(sep1(separator, rule));
}

/**
 * Creates a rule to match one or more of the rules separated by `separator`
 *
 * @param {RuleOrLiteral} separator
 *
 * @param {RuleOrLiteral} rule
 *
 * @return {SeqRule}
 *
 */
function sep1(separator, rule) {
  return seq(rule, repeat(seq(separator, rule)));
}

/**
 * Creates a rule to match two or more of the rules separated by `separator`
 *
 * @param {RuleOrLiteral} separator
 *
 * @param {RuleOrLiteral} rule
 *
 * @return {SeqRule}
 */
function sep2(separator, rule) {
  return seq(rule, repeat1(seq(separator, rule)));
}
