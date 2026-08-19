using System;
using System.Linq;
using System.Linq.Expressions;

namespace DigitalAssetManagement.API.Helpers
{
    public static class ExpressionExtensions
    {
        public static Expression<Func<T, bool>> Or<T>(
            this Expression<Func<T, bool>> expr1,
            Expression<Func<T, bool>> expr2)
        {
            var parameter = expr1.Parameters[0];

            var leftVisitor = new ReplaceExpressionVisitor(expr2.Parameters[0], parameter);
            var left = leftVisitor.Visit(expr2.Body);

            return Expression.Lambda<Func<T, bool>>(
                Expression.OrElse(expr1.Body, left), parameter);
        }

        private class ReplaceExpressionVisitor : ExpressionVisitor
        {
            private readonly Expression _oldValue;
            private readonly Expression _newValue;

            public ReplaceExpressionVisitor(Expression oldValue, Expression newValue)
            {
                _oldValue = oldValue;
                _newValue = newValue;
            }

            public override Expression Visit(Expression? node)
            {
                if (node == _oldValue)
                    return _newValue;
                return base.Visit(node)!;
            }
        }
    }
}
